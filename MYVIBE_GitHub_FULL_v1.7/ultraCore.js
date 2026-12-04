export const dayKey=(ms=Date.now())=>{const d=new Date(ms);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export function recordListening(days,id,delta,play,now=Date.now()){
 const day=dayKey(now), old=days[day]||{}, row=old[id]||{seconds:0,plays:0};
 const next={...days,[day]:{...old,[id]:{seconds:row.seconds+Math.max(0,Math.min(3,Number(delta)||0)),plays:row.plays+(play?1:0)}}};
 return Object.fromEntries(Object.keys(next).sort().slice(-366).map(k=>[k,next[k]]));
}
export function listeningReport(days,tracks,period='month',now=Date.now()){
 const d=new Date(now);let start=dayKey(now);if(period==='year')start=start.slice(0,4)+'-01-01';else if(period==='week'){d.setDate(d.getDate()-6);start=dayKey(d.getTime());}else start=start.slice(0,7)+'-01';
 const all={};for(const [day,rows] of Object.entries(days||{})){if(day<start||day>dayKey(now))continue;for(const [id,v] of Object.entries(rows)){const a=all[id]||(all[id]={id,seconds:0,plays:0});a.seconds+=v.seconds||0;a.plays+=v.plays||0;}}
 const lookup=new Map(tracks.map(t=>[t.id,t]));const ranked=Object.values(all).map(x=>({...x,title:lookup.get(x.id)?.title||'Noma’lum trek',artist:lookup.get(x.id)?.artist||'Noma’lum',genre:lookup.get(x.id)?.genre||'Noma’lum'})).sort((a,b)=>b.seconds-a.seconds||b.plays-a.plays);
 const group=key=>{const m=new Map();for(const x of ranked)m.set(x[key],(m.get(x[key])||0)+x.seconds);return [...m].map(([name,seconds])=>({name,seconds})).sort((a,b)=>b.seconds-a.seconds);};
 return {seconds:ranked.reduce((a,b)=>a+b.seconds,0),plays:ranked.reduce((a,b)=>a+b.plays,0),unique:ranked.length,ranked,artists:group('artist'),genres:group('genre'),start};
}
export function cacheEvictions(entries,limit,protectedIds=[]){const protectedSet=new Set(protectedIds);let total=entries.reduce((s,e)=>s+e.size,0);const remove=[];for(const e of [...entries].sort((a,b)=>a.at-b.at)){if(total<=limit)break;if(protectedSet.has(e.id))continue;remove.push(e.id);total-=e.size;}return {remove,total};}
export function pcmEnvelope(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), str=(i,n)=>String.fromCharCode(...bytes.subarray(i,i+n));
 if(bytes.length<44||str(0,4)!=='RIFF'||str(8,4)!=='WAVE')return null;
 let fmt=null,data=null;for(let i=12;i+8<=bytes.length;){const len=v.getUint32(i+4,true),p=i+8;if(p+len>bytes.length)return null;const tag=str(i,4);if(tag==='fmt '&&len>=16)fmt={kind:v.getUint16(p,true),channels:v.getUint16(p+2,true),rate:v.getUint32(p+4,true),align:v.getUint16(p+12,true),bits:v.getUint16(p+14,true)};if(tag==='data')data={p,len};i=p+len+(len%2);}
 if(!fmt||!data||fmt.kind!==1||fmt.bits!==16||fmt.channels<1||fmt.channels>8||fmt.align!==fmt.channels*2||fmt.rate<8000||fmt.rate>192000)return null;
 const frames=Math.floor(data.len/fmt.align),step=Math.max(1,Math.floor(fmt.rate/10)),levels=[];
 for(let f=0;f<frames;f+=step){let sum=0,count=0;for(let j=f;j<Math.min(frames,f+step);j+=8){for(let c=0;c<fmt.channels;c++){const a=v.getInt16(data.p+j*fmt.align+c*2,true)/32768;sum+=a*a;count++;}}levels.push(Math.min(1,Math.sqrt(sum/Math.max(1,count))*2.5));}
 return {interval:step/fmt.rate,levels};
}
export function translationLines(lyrics){return lyrics?.segments?.length?lyrics.segments.map(x=>String(x.text||'')):String(lyrics?.text||'').split(/\n/).filter(Boolean).flatMap(x=>x.match(/.{1,500}/gu)||[]);}
