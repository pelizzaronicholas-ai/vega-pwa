// Archivio clip della Modalità Sessione: IndexedDB dedicato, separato da tutto il resto di VEGA
const DB="vega_session_v1"

function open(){
  return new Promise((res,rej)=>{
    const r=indexedDB.open(DB,1)
    r.onupgradeneeded=()=>{ r.result.createObjectStore("meta"); r.result.createObjectStore("video") }
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error)
  })
}
const run=async(stores,mode,fn)=>{
  const d=await open()
  return new Promise((res,rej)=>{
    const tx=d.transaction(stores,mode); let out
    out=fn(tx)
    tx.oncomplete=()=>{d.close();res(out&&out.result!==undefined?out.result:out)}
    tx.onerror=()=>{d.close();rej(tx.error)}; tx.onabort=()=>{d.close();rej(tx.error)}
  })
}
export const putClip=(meta,blob)=>run(["meta","video"],"readwrite",tx=>{tx.objectStore("video").put(blob,meta.id);tx.objectStore("meta").put(meta,meta.id)})
export const putMeta=(meta)=>run(["meta"],"readwrite",tx=>{tx.objectStore("meta").put(meta,meta.id)})
export const getMeta=(id)=>run(["meta"],"readonly",tx=>tx.objectStore("meta").get(id))
export const getBlob=(id)=>run(["video"],"readonly",tx=>tx.objectStore("video").get(id))
export const delClip=(id)=>run(["meta","video"],"readwrite",tx=>{tx.objectStore("meta").delete(id);tx.objectStore("video").delete(id)})
export async function listMeta(){
  const all=await run(["meta"],"readonly",tx=>tx.objectStore("meta").getAll())
  return (all||[]).sort((a,b)=>b.created-a.created)
}
export async function spaceInfo(){
  try{
    const e=await navigator.storage.estimate()
    return {freeMB:Math.round((e.quota-e.usage)/1048576),usedMB:Math.round(e.usage/1048576)}
  }catch(e){return null}
}
export const MIMES=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
export const pickMime=()=>typeof MediaRecorder==="undefined"?"":(MIMES.find(m=>MediaRecorder.isTypeSupported(m))||"")
