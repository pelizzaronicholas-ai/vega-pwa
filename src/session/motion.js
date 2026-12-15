// Sensori del telefono: cant, inclinazione canna, stabilità (movimento della mira in MOA). Tutto indicativo.
export async function askSensors(){
  const out={}
  try{
    if(typeof DeviceMotionEvent!=="undefined"&&DeviceMotionEvent.requestPermission) out.moto=await DeviceMotionEvent.requestPermission()
    if(typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission) out.orient=await DeviceOrientationEvent.requestPermission()
  }catch(e){out.errore=String(e)}
  return out
}
const deg=r=>r*180/Math.PI
// ref.current = {c,p,ok,ax,ay,stab,buf}; c=cant °, p=inclinazione canna °, stab=raggio RMS ultimi 500 ms in MOA
export function startMotion(ref){
  const buf=[]; let ax=0,ay=0,last=0
  const on=e=>{
    const now=performance.now(), g=e.accelerationIncludingGravity
    let c=ref.current.c, p=ref.current.p, ok=ref.current.ok
    if(g&&g.x!=null){
      const {x,y,z}=g, n=Math.hypot(x,y,z)||1
      c=Math.abs(y)>=Math.abs(x)?deg(Math.atan(x/(y||1e-9))):deg(Math.atan(y/(x||1e-9)))
      p=deg(Math.asin(Math.max(-1,Math.min(1,z/n)))); ok=true
    }
    const r=e.rotationRate
    if(r&&r.beta!=null&&last){
      const dt=Math.min(0.1,(now-last)/1000)
      ax+=(r.gamma||0)*dt; ay+=(r.beta||0)*dt
      buf.push({t:now,ax,ay})
    }
    last=now
    while(buf.length&&now-buf[0].t>2000)buf.shift()
    let stab=null
    const w=buf.filter(q=>now-q.t<=500)
    if(w.length>=3){
      const mx=w.reduce((a,q)=>a+q.ax,0)/w.length, my=w.reduce((a,q)=>a+q.ay,0)/w.length
      stab=Math.sqrt(w.reduce((a,q)=>a+(q.ax-mx)**2+(q.ay-my)**2,0)/w.length)*60
    }
    ref.current={c,p,ok,ax,ay,stab,buf}
  }
  window.addEventListener("devicemotion",on)
  return ()=>window.removeEventListener("devicemotion",on)
}
// punti della traccia (ultimi 1,5 s) in MOA relativi al loro centro
export function traceOf(buf){
  const now=performance.now(), w=buf.filter(q=>now-q.t<=1500)
  if(w.length<2)return []
  const mx=w.reduce((a,q)=>a+q.ax,0)/w.length, my=w.reduce((a,q)=>a+q.ay,0)/w.length
  return w.map(q=>[(q.ax-mx)*60,(q.ay-my)*60])
}
