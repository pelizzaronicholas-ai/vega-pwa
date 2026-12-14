// Raccolta facoltativa di profili e punti di truing: anonima, senza coordinate, inviata solo col consenso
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
    ...gear(input), profileId:text(input.profileId,20),
  }
}
const text = (v,n=60) => String(v??"").slice(0,n)
const gear = i => ({ rifle:text(i.rifle), barrelIn:round(i.barrelIn,1), optic:text(i.optic) })

// Profilo arma: solo dati tecnici, mai il nome del profilo né le note
export function buildProfile(p, uid, date=new Date().toISOString()){
  return {
    v:1, type:"profile", uid, date:date.slice(0,10), profileId:text(p.id,20),
    ...gear({ rifle:p.rifleName, barrelIn:p.barrelLengthIn, optic:p.scopeName }),
    scopeUnit:text(p.scopeUnit,6), clickValue:round(p.clickValue,3),
    ammo:text(p.ammoKey), bcModel:text(p.bcModel,10), bc:round(p.bcValue,4), mv:round(p.mvMs,1),
    scopeH:round(p.scopeHeightCm,1), zeroM:round(p.zeroM,0), twistCm:round(p.twistCm,2),
    dragFactor: p.useTruing ? round(p.customDragFactor,4) : 1,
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

const newUid = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(16)+Math.random().toString(16).slice(2)
// I punti di truing del profilo diventano risultati; meteo e previsione li fornisce pointInfo(profilo, punto)
function buildPoints(p, uid, pointInfo){
  return (p.truingPoints??[]).map(t=>buildRecord({
    uid, date:t.date||undefined, dist:t.dist, measuredMrad:t.measuredMrad??"", profileId:p.id,
    rifle:p.rifleName, barrelIn:p.barrelLengthIn, optic:p.scopeName, ammo:p.ammoKey??"", bcModel:p.bcModel??"",
    mv:p.mvMs, scopeH:p.scopeHeightCm, zeroM:p.zeroM, ...pointInfo(p,t),
  })).filter(Boolean)
}
const slot = r => `${r.type??"point"}|${r.profileId}|${r.dist??""}`
// Ciò che è ancora in coda viene sostituito dalla versione più recente
export function addProfiles(data, profiles, pointInfo=()=>({})){
  if(!data.consent) return data
  const recs = profiles.flatMap(p=>[buildProfile(p, data.uid), ...buildPoints(p, data.uid, pointInfo)])
  const slots = new Set(recs.map(slot))
  return { ...data, queue:[...data.queue.filter(r=>!slots.has(slot(r))), ...recs] }
}
// Togliendo il consenso si svuota anche la coda
export function setConsent(data, yes){
  return { ...data, consent:yes, queue:yes ? data.queue : [], uid:data.uid ?? (yes ? newUid() : null) }
}
// Invia la coda salvata senza perdere ciò che viene aggiunto durante l'invio
let running = null
export function syncShare(store, url, fetchFn){
  running ??= (async()=>{
    const before = loadShare(store)
    const after = await flushQueue(before, url, fetchFn)
    const kept = new Set(after.queue.map(r=>JSON.stringify(r)))
    const done = new Set(before.queue.map(r=>JSON.stringify(r)).filter(k=>!kept.has(k)))
    const now = loadShare(store)
    const next = { ...now, sent:now.sent+done.size, queue:now.queue.filter(r=>!done.has(JSON.stringify(r))) }
    saveShare(store, next)
    return next
  })().finally(()=>{ running=null })
  return running
}
