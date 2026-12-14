// Reticolo: hold per più bersagli e statistiche della traccia volata
export const LETTERS = "ABCDEFGHIJKL".split("")

// Aggiunge o aggiorna un bersaglio; senza lettera prende la prima libera
export function setTarget(list, dist, letter){
  const id = letter ?? LETTERS.find(l=>!list.some(t=>t.id===l))
  if(!id || !(dist>=10 && dist<=2000)) return { list, id:null }
  const next = [...list.filter(t=>t.id!==id), { id, dist }].sort((a,b)=>a.id.localeCompare(b.id))
  return { list:next, id }
}

// Dove cade il bersaglio nel reticolo (x + = destra, y + = sotto il centro).
// Correzione su/destra = si mira più in alto/a destra, quindi il punto sta sotto/a sinistra.
export const holdPoint = (elev, wind) => ({ x: -wind, y: elev })

// campioni [ms, yaw mrad (+ destra), pitch mrad (+ alto), cant gradi]
export function traceStats(samples, shotMs=null){
  const aim = shotMs==null ? samples : samples.filter(s=>s[0]<=shotMs)
  if(aim.length<2) return { wobble:null, atShot:null, seconds:null }
  const mean = i => aim.reduce((a,s)=>a+s[i],0)/aim.length
  const mx = mean(1), my = mean(2)
  const wobble = Math.sqrt(aim.reduce((a,s)=>a+(s[1]-mx)**2+(s[2]-my)**2,0)/aim.length)
  let atShot = null
  if(shotMs!=null){
    const end = aim[aim.length-1]
    atShot = Math.max(...aim.filter(s=>s[0]>=shotMs-250).map(s=>Math.hypot(s[1]-end[1], s[2]-end[2])))
  }
  return { wobble, atShot, seconds:(aim[aim.length-1][0]-aim[0][0])/1000 }
}

// Messaggi del visore -> sessione di cattura. Valori trasmessi come interi (centesimi di mrad, decimi di grado)
export function applyImu(session, m){
  if(m.shot!=null) return { ...session, shots:[...session.shots, m.shot] }
  if(!m.s) return session
  const add = m.s.map(([ms,y,p,c])=>[ms, y/100, p/100, c/10])
  return { ...session, samples:[...session.samples, ...add].slice(-6000) }   // 2 minuti a 50 Hz
}

// Cattura avviata dalla pagina "traccia" del visore: si tiene la coda dei dati e si salva a ogni sparo
export const makeTrace = (session, note, id=Date.now()) =>
  ({ id, date:new Date(id).toISOString(), note, ...session, samples:session.samples.slice(-1500) })   // ultimi 30 s

export function autoRecord(session, m){
  if(m.cal===0 || m.err) return { samples:[], shots:[] }
  return applyImu(session, m)
}
