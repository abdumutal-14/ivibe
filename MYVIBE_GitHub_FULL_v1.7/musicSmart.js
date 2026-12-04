import * as FS from './fileStore';
import * as ImageManipulator from 'expo-image-manipulator';
import {decode,encode} from 'base64-arraybuffer';
import jpeg from 'jpeg-js';
import {parseID3,parseMP4,filenameMetadata,paletteFromPixels,normalizeText} from './smartCore';
const dir=()=>FS.documentDirectory+'myvibe/';
export const coverUri=t=>t?.coverFile?FS.cachedUri(dir()+t.coverFile):undefined;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let lastLookup=0, lookupChain=Promise.resolve();
async function lookup(t){
 const title=t.title?.trim(),artist=t.artist?.trim();if(!title)return [];
 const contact=process.env.EXPO_PUBLIC_MUSICBRAINZ_CONTACT?.trim();
 if(!contact)throw Error('MusicBrainz uchun .env faylida EXPO_PUBLIC_MUSICBRAINZ_CONTACT sozlang.');
 const esc=v=>v.replace(/([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)/g,'\\$1');
 const query=`recording:"${esc(title)}"${artist?` AND artist:"${esc(artist)}"`:''}`;
 const go=async()=>{await sleep(Math.max(0,1100-(Date.now()-lastLookup)));lastLookup=Date.now();const r=await fetch('https://musicbrainz.org/ws/2/recording/?fmt=json&limit=10&query='+encodeURIComponent(query),{headers:{'User-Agent':`MYVIBE/1.5 (${contact})`,Accept:'application/json'}});if(!r.ok)throw Error('MusicBrainz: '+r.status);return r.json();};
 const pending=lookupChain.then(go);lookupChain=pending.catch(()=>{});const data=await pending;
 const results=[];for(const rec of data.recordings||[]){const a=(rec['artist-credit']||[]).map(x=>(x.name||x.artist?.name||'')+(x.joinphrase||'')).join('');for(const rel of (rec.releases||[]).slice(0,3)){if(!/^[0-9a-f-]{36}$/i.test(rel.id||''))continue;results.push({title:rec.title,artist:a,album:rel.title,genre:rec.tags?.[0]?.name||'',releaseId:rel.id,score:rec.score||0});}}return results.slice(0,15);
}
async function readBytes(uri,position,length){return new Uint8Array(decode(await FS.readAsStringAsync(uri,{encoding:FS.EncodingType.Base64,position,length})));}
async function readTags(t){const path=dir()+t.file,info=await FS.getInfoAsync(path);if(!info.exists||!info.size)return {};const ext=t.filename?.split('.').pop().toLowerCase();if(ext==='mp3'){if(info.size<10)return {};const a=await readBytes(path,0,10);if(String.fromCharCode(...a.slice(0,3))!=='ID3')return {};const n=10+((a[6]&127)*2097152+(a[7]&127)*16384+(a[8]&127)*128+(a[9]&127));if(n>8*1024*1024||n>info.size)return {};return parseID3(await readBytes(path,0,n));}
 if(['m4a','mp4'].includes(ext)){const u32=(a,i)=>a[i]*16777216+a[i+1]*65536+a[i+2]*256+a[i+3];for(let p=0,count=0;p+8<=info.size&&count<100;p++,count++){const a=await readBytes(path,p,Math.min(16,info.size-p));let n=u32(a,0),header=8;if(n===1){if(a.length<16||u32(a,8)!==0)break;n=u32(a,12);header=16;}if(n===0)n=info.size-p;if(n<header||p+n>info.size)break;const type=String.fromCharCode(...a.slice(4,8));if(type==='moov'){if(n>8*1024*1024)return {};return parseMP4(await readBytes(path,p,n));}p+=n-1;} }return {};}
export async function extractLocal(t){
 const fallback=filenameMetadata(t.filename||t.title||'');const out={...fallback};if(!t.file)return out;
 try{const {picture,...tags}=await readTags(t);Object.assign(out,tags);if(picture){const tmp=dir()+t.id+'.embedded.'+(picture.mime==='image/png'?'png':'jpg');try{await FS.writeAsStringAsync(tmp,encode(picture.bytes.buffer.slice(picture.bytes.byteOffset,picture.bytes.byteOffset+picture.bytes.byteLength)),{encoding:FS.EncodingType.Base64});Object.assign(out,await saveArtwork(t.id,tmp));}catch{}finally{await FS.deleteAsync(tmp,{idempotent:true}).catch(()=>{});}}}catch{}return out;
}
async function saveArtwork(id,uri){const image=await ImageManipulator.manipulateAsync(await FS.playableUri(uri),[{resize:{width:500}}],{compress:.85,format:ImageManipulator.SaveFormat.JPEG});const coverFile=id+'.cover.jpg';await FS.deleteAsync(dir()+coverFile,{idempotent:true});await FS.copyAsync({from:image.uri,to:dir()+coverFile});await FS.playableUri(dir()+coverFile);let palette;try{const thumb=await ImageManipulator.manipulateAsync(image.uri,[{resize:{width:24,height:24}}],{base64:true,compress:.8,format:ImageManipulator.SaveFormat.JPEG});try{palette=paletteFromPixels(jpeg.decode(new Uint8Array(decode(thumb.base64)),{useTArray:true}).data);}finally{await FS.deleteAsync(thumb.uri,{idempotent:true}).catch(()=>{});}}catch{}finally{await FS.deleteAsync(image.uri,{idempotent:true}).catch(()=>{});}return {coverFile,palette};}
export const findMetadata=lookup;
export async function applyCatalog(t,choice){const out={title:choice.title,artist:choice.artist,album:choice.album,genre:choice.genre||t.genre||'',metadataSource:'MusicBrainz',releaseId:choice.releaseId};if(!t.coverFile){const tmp=dir()+t.id+'.cover.tmp';try{const r=await FS.downloadAsync('https://coverartarchive.org/release/'+choice.releaseId+'/front-500',tmp);if(r.status>=200&&r.status<300){const info=await FS.getInfoAsync(tmp);if(info.size<8*1024*1024)Object.assign(out,await saveArtwork(t.id,tmp));}}catch{}finally{await FS.deleteAsync(tmp,{idempotent:true}).catch(()=>{});}}return out;}
export async function autoCatalog(t){const choices=await lookup(t);if(!t.artist)return null;const exact=choices.filter(c=>normalizeText(c.title)===normalizeText(t.title)&&normalizeText(c.artist)===normalizeText(t.artist)&&(!t.album||normalizeText(t.album)===normalizeText(c.album)));const albums=new Set(exact.map(c=>normalizeText(c.album)));if(exact.length&&albums.size===1)return applyCatalog(t,exact[0]);return null;}
