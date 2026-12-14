// Browser file system for MYVIBE. Audio and artwork persist as Blobs in IndexedDB.
export const documentDirectory = 'myvibe-local://documents/';
export const cacheDirectory = 'myvibe-local://cache/';
export const EncodingType = { Base64: 'base64', UTF8: 'utf8' };
const isLocal = uri => typeof uri === 'string' && uri.startsWith('myvibe-local://');
const urls = new Map();
let opening;
function db() {
  if (!opening) {
    opening = new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) return reject(Error('Brauzer audio xotirasini qo‘llamaydi.'));
      const r = indexedDB.open('myvibe-files-v1', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => {
        const d = r.result;
        d.onversionchange = () => { d.close(); opening = undefined; };
        resolve(d);
      };
      r.onerror = () => reject(r.error || Error('Audio xotirasi ochilmadi.'));
    }).catch(e => { opening = undefined; throw e; });
  }
  return opening;
}
async function request(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('files', mode);
    let r;
    try { r = fn(t.objectStore('files')); }
    catch (e) { t.abort(); reject(e); return; }
    t.oncomplete = () => resolve(r && r.result);
    t.onerror = t.onabort = () => reject(t.error || r?.error || Error('Fayl saqlanmadi.'));
  });
}
function forget(uri) {
  const old = urls.get(uri);
  if (old) { URL.revokeObjectURL(old); urls.delete(uri); }
}
async function getBlob(uri) {
  if (uri instanceof Blob) return uri;
  if (isLocal(uri)) {
    const b = await request('readonly', s => s.get(uri));
    if (!(b instanceof Blob)) throw Error('Mahalliy audio fayl topilmadi.');
    return b;
  }
  const r = await fetch(uri);
  if (!r.ok) throw Error('Fayl o‘qilmadi: ' + r.status);
  return r.blob();
}
async function put(uri, blob) {
  if (!isLocal(uri)) throw Error('Noto‘g‘ri fayl manzili.');
  await request('readwrite', s => s.put(blob, uri));
  forget(uri);
}
export const makeDirectoryAsync = async () => { await db(); };
export const cachedUri = uri => isLocal(uri) ? urls.get(uri) : uri;
export async function playableUri(uri) {
  if (!isLocal(uri)) return uri;
  if (urls.has(uri)) return urls.get(uri);
  const blob = await getBlob(uri);
  if (!urls.has(uri)) urls.set(uri, URL.createObjectURL(blob));
  return urls.get(uri);
}
export async function initialize() {
  await db();
  // Load only album covers, not entire music files.
  const keys = await request('readonly', s => s.getAllKeys());
  await Promise.all(keys.filter(k => typeof k === 'string' && k.endsWith('.cover.jpg')).map(k => playableUri(k).catch(() => {})));
}
export async function getInfoAsync(uri) {
  try {
    const b = await getBlob(uri);
    return { exists: true, isDirectory: false, size: b.size, uri };
  } catch (e) {
    if (isLocal(uri) && e.message === 'Mahalliy audio fayl topilmadi.') return { exists: false, isDirectory: false, uri };
    throw e;
  }
}
export async function copyAsync({from, to}) { await put(to, await getBlob(from)); }
export async function moveAsync({from,to}) { await copyAsync({from,to}); await deleteAsync(from,{idempotent:true}); }
export async function deleteAsync(uri, options = {}) {
  if (!isLocal(uri)) {
    if (typeof uri === 'string' && uri.startsWith('blob:')) URL.revokeObjectURL(uri);
    return;
  }
  if (uri.endsWith('/')) {
    const keys = await request('readonly', s => s.getAllKeys());
    for (const k of keys.filter(x => typeof x === 'string' && x.startsWith(uri))) {
      await request('readwrite', s => s.delete(k)); forget(k);
    }
    return;
  }
  await request('readwrite', s => s.delete(uri));
  forget(uri);
}
export async function readAsStringAsync(uri, options = {}) {
  let b = await getBlob(uri);
  const p = options.position || 0;
  if (options.position != null || options.length != null)
    b = b.slice(p, options.length == null ? undefined : p + options.length);
  if (options.encoding !== EncodingType.Base64) return b.text();
  const data = new Uint8Array(await b.arrayBuffer());
  const chunks = [];
  for (let i = 0; i < data.length; i += 8192) chunks.push(String.fromCharCode(...data.subarray(i, i+8192)));
  return btoa(chunks.join(''));
}
function mimeFor(uri) {
  if (/\.png$/i.test(uri)) return 'image/png';
  if (/\.jpe?g$/i.test(uri)) return 'image/jpeg';
  return 'application/octet-stream';
}
export async function writeAsStringAsync(uri, value, options = {}) {
  let data = value;
  if (options.encoding === EncodingType.Base64) data = Uint8Array.from(atob(value), c => c.charCodeAt(0));
  await put(uri, new Blob([data], {type:mimeFor(uri)}));
}
export async function downloadAsync(url, dest, options = {}) {
  const r = await fetch(url, { headers: options.headers });
  if (r.ok) await put(dest, await r.blob());
  return { status:r.status, uri:dest, headers:Object.fromEntries(r.headers.entries()) };
}
export function createDownloadResumable(url, dest, options = {}, progress) {
  const controller = new AbortController();
  return {
    cancelAsync: async () => { controller.abort(); },
    downloadAsync: async () => {
      const r = await fetch(url, { headers:options.headers, signal:controller.signal });
      if (!r.ok) return {status:r.status,uri:dest};
      const total = Number(r.headers.get('content-length')) || 0;
      if (r.body && r.body.getReader) {
        const reader = r.body.getReader(), parts = [];
        let n = 0;
        try {
          while (true) {
            const {done,value} = await reader.read();
            if (done) break;
            n += value.length;
            progress?.({totalBytesWritten:n,totalBytesExpectedToWrite:total});
            if (controller.signal.aborted) { await reader.cancel(); return null; }
            parts.push(value);
          }
        } finally { reader.releaseLock(); }
        await put(dest,new Blob(parts,{type:r.headers.get('content-type')||''}));
      } else {
        const blob = await r.blob();
        progress?.({totalBytesWritten:blob.size,totalBytesExpectedToWrite:total});
        if (controller.signal.aborted) return null;
        await put(dest,blob);
      }
      return {status:r.status,uri:dest};
    }
  };
}

// Return the stored Blob directly for browser Storage uploads (no base64 round trip).
export async function readBlobAsync(uri) { return getBlob(uri); }
