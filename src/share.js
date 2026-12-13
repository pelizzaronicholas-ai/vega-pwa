// Raccolta facoltativa di risultati di tiro: anonima, senza coordinate, inviata solo col consenso
export const KEY_SHARE = "vega_share_v1"
const round = (v,d) => Number.isFinite(+v) && v!==null && v!=="" ? +(+v).toFixed(d) : null

export function buildRecord(input){
  const dist = round(input.dist,0), measured = round(input.measuredMrad,2)
  if(!(dist>=10 && dist<=2000) || measured===null || measured<-5 || measured>60) return null
  return {
    v:1, uid:input.uid, date:(input.date??new Date().toISOString()).slice(0,10),
    ammo:String(input.ammo).slice(0,60), bcModel:String(input.bcModel).slice(0,10),
    dist, measuredMrad:measured, predictedMrad:round(input.predictedMrad,2),
    mv:round(input.mv,1), tempC:round(input.tempC,0), pressureHpa:round(input.pressureHpa,0),
    altM: input.altM==null ? null : Math.round(input.altM/50)*50,
    scopeH:round(input.scopeH,1), zeroM:round(input.zeroM,0), humidity:round(input.humidity,0),
  }
}
export function loadShare(store){
  try{ return { consent:false, uid:null, queue:[], sent:0, ...JSON.parse(store.getItem(KEY_SHARE)||"{}") } }
  catch{ return { consent:false, uid:null, queue:[], sent:0 } }
}
export function saveShare(store, data){
  try{ store.setItem(KEY_SHARE, JSON.stringify(data)) }catch{/* memoria piena */}
}
// Invia la coda; ciò che fallisce resta per il prossimo tentativo
export async function flushQueue(data, url, fetchFn){
  if(!url || !data.consent) return data
  const left = []; let sent = data.sent
  for(const rec of data.queue){
    try{
      const res = await fetchFn(url, { method:"POST", headers:{ "Content-Type":"text/plain" }, body:JSON.stringify(rec) })
      if(res.ok && (await res.json()).ok) sent++
      else left.push(rec)
    }catch{ left.push(rec) }
  }
  return { ...data, queue:left, sent }
}
