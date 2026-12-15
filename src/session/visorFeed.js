// Dati di inclinazione dal VISORE (il dispositivo montato sul fucile), ricevuti via BLE come messaggi {t:"imu"} (vedi VISOR_PROTOCOL.md).
// Il telefono sta su treppiede: i suoi sensori NON sono mai la sorgente di cant / canna / stabilità.
// Unità interne: angoli in MOA (come il resto della Sessione), conversione solo in visualizzazione.
const MOA_PER_MRAD=3.4377, DEG_PER_MRAD=0.0572958
export const STALE_MS=2000   // oltre questo tempo senza campioni il dato si considera assente

export const makeFeed=()=>({status:"off",c:null,p:null,stab:null,buf:[],last:0})
// status: "off" nessun messaggio ricevuto | "err" il visore non ha IMU | "cal" calibrazione | "ready" pronto | "ok" campioni in arrivo

// messaggio imu -> aggiorna lo stato (funzione impura sul ref, come motion.js). Restituisce true se il messaggio è uno sparo.
export function onImu(ref,m,now=performance.now()){
  const s=ref.current
  if(m.err){ ref.current={...makeFeed(),status:"err"}; return false }
  if(m.cal===0){ ref.current={...makeFeed(),status:"cal"}; return false }
  if(m.cal===1){ ref.current={...s,status:s.status==="ok"?"ok":"ready"}; return false }
  if(Array.isArray(m.s)&&m.s.length){
    const lastMs=m.s[m.s.length-1][0]
    const buf=s.buf.slice(); let c=s.c,p=s.p
    for(const [ms,yaw,pitch,cant] of m.s){
      const t=now-(lastMs-ms)
      buf.push({t,ax:yaw/100*MOA_PER_MRAD,ay:pitch/100*MOA_PER_MRAD})
      c=cant/10                       // gradi, + = troppo a destra
      p=pitch/100*DEG_PER_MRAD        // inclinazione canna in gradi rispetto allo zero del visore
    }
    while(buf.length&&now-buf[0].t>2000)buf.shift()
    const w=buf.filter(q=>now-q.t<=500); let stab=null
    if(w.length>=3){
      const mx=w.reduce((a,q)=>a+q.ax,0)/w.length, my=w.reduce((a,q)=>a+q.ay,0)/w.length
      stab=Math.sqrt(w.reduce((a,q)=>a+(q.ax-mx)**2+(q.ay-my)**2,0)/w.length)
    }
    ref.current={status:"ok",c,p,stab,buf,last:now}
  }
  return m.shot!=null
}
export const isLive=(f,now=performance.now())=>f.status==="ok"&&now-f.last<=STALE_MS

// punti della traccia (ultimi 1,5 s), in MOA relativi al loro centro
export function traceOf(buf,now=performance.now()){
  const w=buf.filter(q=>now-q.t<=1500)
  if(w.length<2)return []
  const mx=w.reduce((a,q)=>a+q.ax,0)/w.length, my=w.reduce((a,q)=>a+q.ay,0)/w.length
  return w.map(q=>[q.ax-mx,q.ay-my])
}
// testo di stato mostrato al posto dei valori quando mancano i dati
export function feedNote(f,visorOn,now=performance.now()){
  if(!visorOn)return "VISORE NON COLLEGATO · dati inclinazione assenti"
  if(f.status==="err")return "IL VISORE NON HA IL SENSORE (IMU)"
  if(f.status==="cal")return "VISORE IN CALIBRAZIONE · fucile fermo"
  if(!isLive(f,now))return "NESSUN DATO DAL VISORE · in attesa (fucile fermo per la calibrazione)"
  return null
}
