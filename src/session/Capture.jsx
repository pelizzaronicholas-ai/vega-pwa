import { useState, useRef, useEffect, useCallback } from "react"
import { putClip, pickMime, spaceInfo } from "./store.js"
import { makeFeed, onImu, isLive, traceOf, feedNote } from "./visorFeed.js"
import Overlay, { SAFE } from "./Overlay.jsx"
import { GRN, RED, BLUE, YEL, AMB, CYN, f, sg, elev, wind, clock, secs, loadUi, saveUi, useFit, stageStyle, TS, LB, NUM, BT, Trio, OpSlider, Slider, ang, ulab } from "./ui.jsx"

const W=844, H=390

// info = valori VEGA in sola lettura: {profile, dist, unit, dropMoa, windMoa, wind, timerSecs, timerRunning}
export default function Capture({info,onClose}){
  const [phase,setPhase]=useState("idle")   // idle | ready | rec | saving
  const [msg,setMsg]=useState(null)
  const [ui,setUi]=useState(loadUi)
  const [auto,setAuto]=useState(true)
  const [flash,setFlash]=useState(false)
  const [level,setLevel]=useState(0)
  const [space,setSpace]=useState(null)
  const [,setTick]=useState(0)
  const box=useRef(null), vid=useRef(null), stream=useRef(null), rec=useRef(null), chunks=useRef([])
  const infoRef=useRef(info); infoRef.current=info
  const sens=useRef(makeFeed())   // dati del Visore (cant, canna, stabilità): mai dai sensori del telefono
  const au=useRef(null), tick=useRef(0), recSent=useRef(false)
  const R=useRef({t0:0,samples:[],shots:[],last:-1e9,thumb:null})
  const tm0=useRef(null), tmPrev=useRef(false)
  const uiRef=useRef(ui); uiRef.current=ui
  const autoRef=useRef(auto); autoRef.current=auto
  const phaseRef=useRef(phase); phaseRef.current=phase
  const fit=useFit(box,W,H)

  const cleanup=useCallback(()=>{
    clearInterval(tick.current)
    if(au.current){cancelAnimationFrame(au.current.raf);try{au.current.ctx.close()}catch(e){}; au.current=null}
    stream.current?.getTracks().forEach(t=>t.stop()); stream.current=null
  },[])
  useEffect(()=>{spaceInfo().then(setSpace);return cleanup},[cleanup])
  // il Visore manda i messaggi imu: li riceviamo da App tramite info.imuHook (non consuma i messaggi, la traccia volata continua a funzionare)
  useEffect(()=>{
    const h=infoRef.current.imuHook; if(!h)return
    h.current=(m)=>{ const shot=onImu(sens,m); if(shot&&phaseRef.current==="rec"){const n=performance.now(); if(n-R.current.last>500){R.current.last=n;addShot("visor")}} }
    return()=>{h.current=null; if(recSent.current){infoRef.current.visorSend?.({t:"rec",on:0});recSent.current=false}}
  },[])
  const visorOn=!!info.visorOn
  useEffect(()=>{ if(phase!=="idle"&&visorOn){infoRef.current.visorSend?.({t:"rec",on:1});recSent.current=true} },[phase==="idle",visorOn])
  const setUiS=(p)=>{const n={...uiRef.current,...p};setUi(n);saveUi(n)}

  const cantNow=()=>isLive(sens.current)?+sens.current.c.toFixed(2):null
  const pitchNow=()=>isLive(sens.current)?+sens.current.p.toFixed(2):null
  const tmNow=()=>tm0.current!=null?Math.round(performance.now()-tm0.current):null
  const snap=()=>{
    const i=infoRef.current
    return {d:i.dist,e:i.dropMoa,w:i.windMoa,ws:i.wind,c:cantNow(),p:pitchNow(),
      s:isLive(sens.current)&&sens.current.stab!=null?+sens.current.stab.toFixed(2):null,tm:tmNow()}
  }
  const addShot=(src)=>{
    const t=Math.round(performance.now()-R.current.t0)
    R.current.shots.push({t,src,...snap()})
    setFlash(true); setTimeout(()=>setFlash(false),400)
  }

  const startCamera=async()=>{
    setMsg(null)
    try{
      const s=await navigator.mediaDevices.getUserMedia({
        video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}},
        audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},
      })
      stream.current=s
      vid.current.srcObject=s; vid.current.muted=true; await vid.current.play().catch(()=>{})
      const AC=window.AudioContext||window.webkitAudioContext
      const ctx=new AC(); await ctx.resume().catch(()=>{})
      const an=ctx.createAnalyser(); an.fftSize=1024
      ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(an)
      const buf=new Float32Array(an.fftSize)
      au.current={ctx,raf:0}
      const loop=()=>{
        an.getFloatTimeDomainData(buf); let p=0
        for(let i=0;i<buf.length;i++){const x=Math.abs(buf[i]);if(x>p)p=x}
        setLevel(p)
        const now=performance.now()
        if(phaseRef.current==="rec"&&autoRef.current&&p>uiRef.current.thr&&now-R.current.last>300){R.current.last=now;addShot("auto")}
        if(au.current)au.current.raf=requestAnimationFrame(loop)
      }
      loop()
      // ogni 100 ms: timer VEGA, campione dei dati, ridisegno
      tick.current=setInterval(()=>{
        const run=!!infoRef.current.timerRunning
        if(run&&!tmPrev.current)tm0.current=performance.now()
        if(!run&&tmPrev.current)tm0.current=null
        tmPrev.current=run
        if(phaseRef.current==="rec"){
          const t=Math.round(performance.now()-R.current.t0)
          const sn=snap(); const tr=traceOf(sens.current.buf||[]), last=tr[tr.length-1]
          R.current.samples.push({t,...sn,ax:last?+last[0].toFixed(2):null,ay:last?+last[1].toFixed(2):null})
        }
        setTick(x=>x+1)
      },100)
      setPhase("ready")
    }catch(e){
      cleanup()
      const n=e&&e.name
      setMsg(n==="NotAllowedError"?"Permesso negato. Su iPhone: Impostazioni > VEGA > attiva Fotocamera, Microfono e Movimento, poi riprova."
        :n==="NotFoundError"?"Fotocamera o microfono non trovati.":`Errore camera/microfono: ${e&&e.message||e}`)
    }
  }

  const grabThumb=()=>{
    try{
      const v=vid.current, c=document.createElement("canvas"); c.width=192; c.height=108
      c.getContext("2d").drawImage(v,0,0,192,108); R.current.thumb=c.toDataURL("image/jpeg",.6)
    }catch(e){}
  }

  const start=()=>{
    if(space&&space.freeMB<300)setMsg(`Spazio libero basso (${space.freeMB} MB): la registrazione potrebbe fallire.`)
    try{navigator.storage?.persist?.()}catch(e){}
    chunks.current=[]; R.current={t0:0,samples:[],shots:[],last:-1e9,thumb:null}
    const mime=pickMime()
    let r
    try{ r=new MediaRecorder(stream.current,mime?{mimeType:mime}:undefined) }
    catch(e){ setMsg("Registrazione non supportata su questo dispositivo: "+(e&&e.message||e)); return }
    rec.current=r
    r.ondataavailable=e=>{if(e.data&&e.data.size)chunks.current.push(e.data)}
    const asked=performance.now()
    r.onstart=()=>{const T=performance.now();R.current.t0=T;R.current.delayMs=Math.round(T-asked);setTimeout(grabThumb,1200)}
    r.onerror=e=>setMsg("Errore di registrazione: "+(e.error&&e.error.message||""))
    r.start(1000); setPhase("rec")
  }

  const stop=async()=>{
    const r=rec.current; if(!r||r.state==="inactive")return
    setPhase("saving")
    const durationMs=Math.round(performance.now()-R.current.t0)
    await new Promise(res=>{r.onstop=res;r.stop()})
    const blob=new Blob(chunks.current,{type:r.mimeType||pickMime()||"video/mp4"})
    const i=infoRef.current
    const meta={id:"c"+Date.now(),created:Date.now(),profile:i.profile,unit:i.unit,mime:blob.type,bytes:blob.size,
      durationMs,startDelayMs:R.current.delayMs,mount:"treppiede",src:"visor",visor:R.current.samples.some(x=>x.c!=null),timerSet:i.timerSecs,
      thumb:R.current.thumb,samples:R.current.samples,shots:R.current.shots}
    try{ await putClip(meta,blob); cleanup(); onClose(meta.id) }
    catch(e){
      setMsg("Salvataggio fallito ("+(e&&e.name||"errore")+"): spazio insufficiente? Libera spazio e riprova, la clip non è stata salvata.")
      setPhase("ready")
    }
  }

  const exit=()=>{ if(phase==="rec"||phase==="saving")return; cleanup(); onClose(null) }

  // valori correnti
  const now=performance.now()
  const elapsed=phase==="rec"?now-R.current.t0:0
  const tmShown=tm0.current!=null?now-tm0.current:elapsed
  const shots=R.current.shots
  const base=i=>i.tm!=null?i.tm:i.t
  const first=shots.length?base(shots[0]):null
  let best=null; for(let k=1;k<shots.length;k++){const d=base(shots[k])-base(shots[k-1]);if(d>0&&(best==null||d<best))best=d}
  const c=cantNow(), p=pitchNow(), st=isLive(sens.current)?sens.current.stab:null, note=feedNote(sens.current,visorOn)
  const tr=note?[]:traceOf(sens.current.buf||[])
  const pts=tr.map(([x,y])=>`${(100+Math.max(-90,Math.min(90,x*40))).toFixed(1)},${(90+Math.max(-80,Math.min(80,y*40))).toFixed(1)}`)
  const portrait=fit.w<fit.h
  const I=infoRef.current

  return (
    <Overlay><div style={{position:"absolute",inset:0,fontFamily:"'Share Tech Mono',monospace",color:"#fff"}}>
      <video ref={vid} playsInline muted autoPlay style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",background:"#000"}}/>
      {flash&&<div style={{position:"absolute",inset:0,border:`6px solid ${AMB}`,pointerEvents:"none"}}/>}
      <div ref={box} style={SAFE}>

      {phase==="idle"&&(
        <div style={{position:"absolute",inset:0,background:"rgba(10,12,8,.92)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,padding:16,textAlign:"center"}}>
          <div style={{font:"400 24px 'Saira Stencil One',sans-serif",color:GRN}}>SESSIONE</div>
          <div style={{color:"#d9dfb8",fontSize:13,maxWidth:420}}>Telefono in orizzontale su treppiede. Cant, inclinazione canna e stabilità arrivano dal Visore sul fucile, non dal telefono.</div>
          <div style={{color:visorOn?GRN:AMB,fontSize:13}}>{visorOn?"◉ Visore collegato":"○ Visore non collegato: le inclinazioni risulteranno n.d."}</div>
          {!visorOn&&info.visorConnect&&<button style={{...BT,width:260,height:56,fontSize:15,borderColor:AMB,color:AMB}} onClick={()=>info.visorConnect()}>COLLEGA VISORE</button>}
          <button style={{...BT,width:260,height:64,fontSize:20}} onClick={startCamera}>ATTIVA CAMERA</button>
          <button style={{...BT,width:260,height:56,fontSize:15,borderColor:"#38412a",color:"#9aa07a"}} onClick={exit}>‹ INDIETRO</button>
          {space&&<div style={{color:"#9aa07a",fontSize:12}}>Spazio libero: {space.freeMB} MB</div>}
          {msg&&<div style={{color:AMB,fontSize:13,maxWidth:420}}>{msg}</div>}
        </div>
      )}

      {phase!=="idle"&&portrait&&(
        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(10,12,8,.75)",color:GRN,font:"400 22px 'Saira Stencil One',sans-serif",textAlign:"center",padding:24}}>Ruota il telefono in orizzontale</div>
      )}

      {phase!=="idle"&&!portrait&&(
        <div style={stageStyle(fit,W,H)}>
          <div style={{opacity:ui.op,...TS}}>
            {/* Horiz. level */}
            <div style={{position:"absolute",right:20,top:12,width:200,textAlign:"right"}}><div style={LB}>Horiz. level</div><div style={NUM(38)}>{c==null?"n.d.":f(c)+"°"}</div>
              <div style={{position:"relative",height:30,marginTop:6}}><div style={{position:"absolute",right:0,top:14,width:180,height:4,background:BLUE,transform:`rotate(${c||0}deg)`,boxShadow:"0 0 6px rgba(0,0,0,.7)"}}/><div style={{position:"absolute",right:0,top:15,width:40,height:2,background:"rgba(255,255,255,.8)"}}/></div></div>
            {/* Barrel */}
            <div style={{position:"absolute",left:372,top:12,width:100,textAlign:"center"}}><div style={LB}>Barrel</div><div style={NUM(38)}>{p==null?"n.d.":f(p)+"°"}</div></div>
            {/* mirino + traccia + MOA */}
            <svg style={{position:"absolute",left:630,top:93}} width="200" height="180" viewBox="0 0 200 180" fill="none" aria-hidden="true">
              <line x1="100" y1="6" x2="100" y2="174" stroke="#fff" strokeWidth="2" strokeDasharray="7 6"/><line x1="6" y1="90" x2="194" y2="90" stroke="#fff" strokeWidth="2" strokeDasharray="7 6"/>
              <circle cx="100" cy="90" r="34" stroke="#fff" strokeWidth="1.5" strokeDasharray="4 5" opacity=".7"/>
              {pts.length>1&&<polyline points={pts.join(" ")} stroke={YEL} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>}
            </svg>
            <div style={{position:"absolute",left:640,top:226,...NUM(34,YEL)}}>{ang(st,I.unit)}</div>
            {/* tempo */}
            <div style={{position:"absolute",left:22,top:12}}><div style={NUM(54)}>{secs(tmShown)}<span style={{fontSize:22}}> sec</span></div>
              <div style={{display:"flex",gap:22,marginTop:6}}><div><div style={LB}>SET</div><div style={NUM(22)}>{f(I.timerSecs,2)}</div></div><div><div style={LB}>Best Delta</div><div style={NUM(22)}>{best==null?"—":secs(best)}</div></div></div></div>
            <div style={{position:"absolute",left:22,top:118}}><Trio c={c==null?"n.d.":f(c)+"°"} s={ang(st,I.unit)} b={p==null?"n.d.":f(p)+"°"}/></div>
            {/* Shots */}
            <div style={{position:"absolute",left:322,top:303,width:200,textAlign:"center"}}><div style={NUM(26)}>Shots: {shots.length}</div>
              <div style={{display:"flex",justifyContent:"center",gap:16,marginTop:4}}><div><div style={LB}>Best Delta</div><div style={NUM(17)}>{best==null?"—":secs(best)}</div></div><div><div style={LB}>First shot</div><div style={NUM(17)}>{first==null?"—":secs(first)}</div></div></div></div>
            {/* VEGA */}
            <div style={{position:"absolute",left:16,top:254,width:250}}>
              <div style={{font:"700 15px 'Barlow Condensed',sans-serif",letterSpacing:".12em",color:GRN}}>{(I.profile||"—").toUpperCase()} · {I.dist} m</div>
              <div style={{display:"flex",gap:16,marginTop:4}}>
                <div><div style={{...LB,color:GRN}}>ALZO {I.unit}</div><div style={NUM(24,GRN)}>{elev(I.dropMoa,I.unit)}</div></div>
                <div><div style={{...LB,color:CYN}}>DERIVA</div><div style={NUM(24,CYN)}>{wind(I.windMoa,I.unit)}</div></div>
                <div><div style={{...LB,color:CYN}}>VENTO</div><div style={NUM(24,CYN)}>{f(I.wind)} m/s</div></div></div></div>
          </div>
          {note&&<div style={{position:"absolute",left:222,top:76,width:400,textAlign:"center",color:AMB,font:"700 15px 'Barlow Condensed',sans-serif",letterSpacing:".1em",...TS}}>{note}</div>}
          {!visorOn&&info.visorConnect&&phase==="ready"&&<button style={{...BT,position:"absolute",left:16,top:196,width:130,height:56,fontSize:13,borderColor:AMB,color:AMB}} onClick={()=>info.visorConnect()}>COLLEGA VISORE</button>}
          {/* comandi: sempre pieni */}
          {phase==="rec"&&<>
            <div style={{position:"absolute",left:16,top:196,display:"flex",gap:6}}>
              <button style={{...BT,width:64,height:56,fontSize:12,borderColor:auto?GRN:"#38412a",color:auto?GRN:"#7a7f66"}} onClick={()=>setAuto(a=>!a)}>AUDIO {auto?"ON":"OFF"}</button>
              <button style={{...BT,width:64,height:56,fontSize:12,color:"#9aa07a",borderColor:"#38412a"}} disabled={!shots.length} onClick={()=>{R.current.shots.pop();setTick(x=>x+1)}}>ANNULLA</button>
            </div>
            <button style={{...BT,position:"absolute",right:9,top:270,width:210,height:56,borderColor:AMB,color:AMB,fontSize:20}} onClick={()=>addShot("man")}>MARCA COLPO</button>
          </>}
          {(phase==="ready"||phase==="rec")&&<>
            <div style={{position:"absolute",left:16,bottom:0,display:"flex",gap:14,alignItems:"flex-end"}}>
              <OpSlider value={ui.op} onChange={v=>setUiS({op:v})}/>
              <div style={{width:130,...TS}}><span style={{...LB,fontSize:11}}>Soglia colpo {f(ui.thr,2)}</span>
                <div style={{height:6,background:"rgba(255,255,255,.2)",position:"relative",margin:"3px 0"}}><div style={{height:6,width:`${Math.min(100,level*100)}%`,background:level>ui.thr?AMB:GRN}}/><div style={{position:"absolute",left:`${ui.thr*100}%`,top:-3,width:2,height:12,background:RED}}/></div>
                <Slider value={ui.thr} min={0.1} max={0.95} step={0.05} onChange={v=>setUiS({thr:v})}/></div>
            </div>
            <div style={{position:"absolute",right:210,top:338,...NUM(22),...TS}}>{clock(elapsed)}</div>
            <button aria-label={phase==="rec"?"Stop":"Rec"} onClick={phase==="rec"?stop:start} style={{position:"absolute",right:140,top:326,width:52,height:52,borderRadius:"50%",background:RED,border:"3px solid #fff",boxSizing:"border-box",padding:0,cursor:"pointer",opacity:phase==="rec"?1:.85}}/>
            <button style={{...BT,position:"absolute",right:20,top:328,width:104,height:56,background:RED,borderColor:RED,color:"#fff",fontSize:20}} onClick={phase==="rec"?stop:start}>{phase==="rec"?"STOP":"REC"}</button>
            {phase==="ready"&&<button style={{...BT,position:"absolute",left:272,top:14,width:56,height:48,fontSize:22}} onClick={exit}>‹</button>}
          </>}
          {phase==="saving"&&<div style={{position:"absolute",left:0,right:0,top:170,textAlign:"center",...NUM(24,GRN)}}>Salvataggio clip…</div>}
          {msg&&phase!=="idle"&&<div style={{position:"absolute",left:16,right:16,top:150,color:AMB,fontSize:13,...TS}}>{msg}</div>}
        </div>
      )}
      </div>
    </div></Overlay>
  )
}
