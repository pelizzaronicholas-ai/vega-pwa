import { useState, useEffect, useRef, useCallback } from "react"
import { getMeta, getBlob, putMeta, delClip } from "./store.js"
import Overlay, { SAFE } from "./Overlay.jsx"
import { GRN, RED, BLUE, CYN, AMB, ang, f, sg, elev, wind, secs, loadUi, saveUi, useFit, stageStyle, TS, LB, NUM, BT, Trio, OpSlider } from "./ui.jsx"

const RATES=[0.5,1,0.25]
// Shot list: video in alto, valori del colpo, cerchio del cant, dati VEGA ricostruiti dai dati salvati
export default function Detail({id,info,onBack}){
  const [meta,setMeta]=useState(null)
  const [url,setUrl]=useState(null)
  const [err,setErr]=useState(null)
  const [sel,setSel]=useState(0)
  const [cur,setCur]=useState(0)         // tempo video in ms
  const [dur,setDur]=useState(0)
  const [rate,setRate]=useState(0.5)
  const [ui,setUi]=useState(loadUi)
  const [playing,setPlaying]=useState(false)
  const [confirm,setConfirm]=useState(false)
  const vid=useRef(null), fix=useRef(false), stopAt=useRef(null), box=useRef(null)
  const fit=useFit(box,390,844)

  useEffect(()=>{
    let u=null, dead=false
    ;(async()=>{
      try{
        const m=await getMeta(id), b=await getBlob(id)
        if(dead)return
        if(!m||!b){setErr("Clip non trovata o video mancante.");return}
        u=URL.createObjectURL(b); setMeta(m); setUrl(u); setDur(m.durationMs)
      }catch(e){setErr("Lettura clip fallita: "+(e&&e.message||e))}
    })()
    return()=>{dead=true;if(u)URL.revokeObjectURL(u)}
  },[id])

  const seek=useCallback((ms)=>{const v=vid.current;if(v){v.currentTime=Math.max(0,ms)/1000;setCur(Math.max(0,ms))}},[])
  const onMeta=()=>{const v=vid.current; if(v.duration===Infinity){fix.current=true;v.currentTime=1e7}else if(v.duration)setDur(v.duration*1000)}
  const onTime=()=>{
    const v=vid.current
    if(fix.current&&isFinite(v.duration)){fix.current=false;setDur(v.duration*1000);v.currentTime=0;return}
    if(fix.current)return
    const ms=v.currentTime*1000; setCur(ms)
    if(stopAt.current!=null&&ms>=stopAt.current){stopAt.current=null;v.pause()}
  }
  useEffect(()=>{if(vid.current)vid.current.playbackRate=rate},[rate,url])

  // salta al colpo: 2 s prima, si ferma 0,5 s dopo
  const goShot=(i)=>{
    if(!meta||!meta.shots.length)return
    const k=Math.max(0,Math.min(meta.shots.length-1,i)), s=meta.shots[k]
    setSel(k); stopAt.current=s.t+500; seek(s.t-2000)
    const v=vid.current; if(v){v.playbackRate=rate;v.play().catch(()=>{})}
  }
  const toggle=()=>{const v=vid.current;if(!v)return;stopAt.current=null;v.paused?v.play().catch(()=>{}):v.pause()}

  const del=async()=>{ if(!confirm){setConfirm(true);setTimeout(()=>setConfirm(false),4000);return}
    try{await delClip(id);onBack()}catch(e){setErr("Cancellazione fallita: "+(e&&e.message||e))} }
  const delShot=async()=>{
    if(!meta||!meta.shots.length)return
    const m={...meta,shots:meta.shots.filter((_,i)=>i!==sel)}
    try{await putMeta(m);setMeta(m);setSel(Math.max(0,Math.min(sel,m.shots.length-1)))}catch(e){setErr("Salvataggio fallito: "+(e&&e.message||e))}
  }
  const setOp=(v)=>{const n={...ui,op:v};setUi(n);saveUi(n)}

  if(err)return <div style={{padding:16,color:"#ffb020",background:"#12150d",minHeight:"100%"}}>{err}<button style={{...BT,width:"100%",height:56,marginTop:16}} onClick={onBack}>‹ INDIETRO</button></div>
  if(!meta)return <div style={{padding:16,color:"#9aa07a",background:"#12150d",minHeight:"100%"}}>Caricamento…</div>

  const shots=meta.shots, S=shots[sel]
  // campione più vicino al tempo corrente
  let live=meta.samples[0]||null
  for(let i=0;i<meta.samples.length;i++){if(meta.samples[i].t<=cur)live=meta.samples[i];else break}
  const val=S||live||{}
  const unit=(info&&info.unit)||"MOA"   // unità scelta nel Setup (i dati restano salvati in MOA)
  const o=ui.op
  const cantShown=S?S.c:null

  return (
    <Overlay><div style={{position:"absolute",inset:0,background:"#12150d"}}>
        <video ref={vid} src={url} playsInline preload="metadata" onLoadedMetadata={onMeta} onTimeUpdate={onTime} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} style={{position:"absolute",left:0,top:0,width:"100%",height:`calc(env(safe-area-inset-top,0px) + ${((fit.h-844*fit.k)/2+230*fit.k).toFixed(1)}px)`,objectFit:"cover",background:"#000"}}/>
<div ref={box} style={SAFE}>
    {fit.w>fit.h&&<div style={{position:"absolute",inset:0,zIndex:5,background:"rgba(10,12,8,.9)",display:"flex",alignItems:"center",justifyContent:"center",color:GRN,font:"400 22px 'Saira Stencil One',sans-serif",textAlign:"center",padding:24}}>Ruota il telefono in verticale<button style={{...BT,position:"absolute",left:16,top:16,width:56,height:48,fontSize:22}} onClick={onBack}>‹</button></div>}
    <div style={{...stageStyle(fit,390,844),color:"#fff",fontFamily:"'Share Tech Mono',monospace"}}>
      <div onClick={toggle} style={{position:"relative",height:230}}>
        <div style={{opacity:o,pointerEvents:"none"}}>
          <div style={{position:"absolute",right:14,top:44,textAlign:"right",...TS}}><div style={LB}>Horiz. level</div><div style={NUM(24)}>{live&&live.c!=null?f(live.c)+"°":"n.d."}</div></div>
          <div style={{position:"absolute",left:12,bottom:10,...TS}}><div style={{font:"700 13px 'Barlow Condensed',sans-serif",letterSpacing:".1em",color:GRN}}>{(meta.profile||"—").toUpperCase()} · {live?live.d:"—"} m</div>
            <div style={{font:"400 17px 'Saira Stencil One',sans-serif",color:GRN}}>{live?elev(live.e,unit):"—"} {unit}<span style={{color:CYN}}>  {live?wind(live.w,unit):""}</span></div></div>
        </div>
        {!playing&&<div style={{position:"absolute",left:"50%",top:"50%",width:56,height:56,margin:"-28px 0 0 -28px",borderRadius:"50%",background:"rgba(10,12,8,.6)",border:"2px solid #fff",boxSizing:"border-box",pointerEvents:"none"}}><div style={{position:"absolute",left:21,top:15,borderLeft:"18px solid #fff",borderTop:"11px solid transparent",borderBottom:"11px solid transparent"}}/></div>}
        <button style={{...BT,position:"absolute",left:10,top:40,width:56,height:48,padding:0,fontSize:22}} onClick={onBack}>‹</button>
      </div>
      {/* barra di avanzamento con tacche dei colpi */}
      <div onClick={e=>{const r=e.currentTarget.getBoundingClientRect();seek(((e.clientX-r.left)/r.width)*dur)}} style={{position:"relative",height:28,marginTop:-1,cursor:"pointer",background:"#12150d"}}>
        <div style={{position:"absolute",left:0,right:0,top:0,height:3,background:"#26301c"}}/>
        <div style={{position:"absolute",left:0,top:0,height:3,width:`${dur?Math.min(100,cur/dur*100):0}%`,background:GRN}}/>
        {shots.map((s,i)=><div key={i} style={{position:"absolute",left:`${dur?s.t/dur*100:0}%`,top:0,width:3,height:i===sel?18:10,background:i===sel?"#ffb020":"#9a7a20"}}/>)}
      </div>

      {shots.length>0?<>
        <div style={{position:"absolute",left:16,top:246}}><div style={NUM(30)}>Shot {sel+1}/{shots.length}</div><div style={NUM(20,GRN)}>{secs(S.tm!=null?S.tm:S.t)} sec{S.src==="auto"?"":" · manuale"}</div></div>
        <button style={{...BT,position:"absolute",right:16,top:248,width:96,height:56,fontSize:20}} onClick={()=>setRate(r=>RATES[(RATES.indexOf(r)+1)%RATES.length])}>{String(rate).replace(".",",")}X</button>
        <div style={{position:"absolute",left:10,top:329,width:234,height:64}}><Trio c={S.c==null?"n.d.":f(S.c)+"°"} s={ang(S.s,unit)} b={S.p==null?"n.d.":f(S.p)+"°"} size={24}/></div>
        {!meta.visor&&<div style={{position:"absolute",left:16,top:440,width:230,color:AMB,font:"700 13px 'Barlow Condensed',sans-serif",letterSpacing:".08em"}}>INCLINAZIONI NON REGISTRATE · Visore non collegato durante la ripresa</div>}
        <div style={{position:"absolute",left:250,top:315,width:124,height:123,borderRadius:"50%",border:`8px solid ${RED}`,boxSizing:"border-box",opacity:o}}>
          <div style={{position:"absolute",left:0,right:0,top:13,textAlign:"center",...NUM(22)}}>{cantShown==null?"n.d.":f(cantShown)+"°"}</div>
          <div style={{position:"absolute",left:14,right:14,top:55,height:4,background:BLUE,transform:`rotate(${cantShown||0}deg)`}}/>
          <div style={{position:"absolute",left:6,top:56,width:20,height:2,background:"#fff"}}/><div style={{position:"absolute",right:6,top:56,width:20,height:2,background:"#fff"}}/>
        </div>
        <div style={{position:"absolute",left:16,right:16,top:471}}>
          <div style={{font:"700 15px 'Barlow Condensed',sans-serif",letterSpacing:".12em",color:GRN}}>{(meta.profile||"—").toUpperCase()}</div>
          <div style={{display:"flex",gap:10,marginTop:6}}>
            <div style={{flex:1}}><div style={{...LB,color:GRN}}>DIST</div><div style={NUM(26,GRN)}>{S.d}<span style={{fontSize:13}}> m</span></div></div>
            <div style={{flex:1.2}}><div style={{...LB,color:GRN}}>ALZO {unit}</div><div style={NUM(26,GRN)}>{elev(S.e,unit)}</div></div>
            <div style={{flex:1.2}}><div style={{...LB,color:CYN}}>DERIVA</div><div style={NUM(26,CYN)}>{wind(S.w,unit)}</div></div>
            <div style={{flex:1}}><div style={{...LB,color:CYN}}>VENTO</div><div style={NUM(26,CYN)}>{f(S.ws)}<span style={{fontSize:13}}> m/s</span></div></div></div></div>
      </>:<div style={{position:"absolute",left:16,right:16,top:260,...NUM(22,"#9aa07a"),whiteSpace:"normal"}}>Nessun colpo in questa clip. Tocca il video per guardarla.</div>}

      <div style={{position:"absolute",left:16,top:556}}><OpSlider value={ui.op} onChange={setOp} width={340}/></div>
      <button style={{...BT,position:"absolute",left:16,top:622,width:170,height:56,fontSize:15,color:"#ef6a52",borderColor:"#7a3a2e",opacity:shots.length?1:.4}} disabled={!shots.length} onClick={delShot}>ELIMINA COLPO</button>
      <button style={{...BT,position:"absolute",left:204,top:622,width:170,height:56,fontSize:15,color:confirm?"#12150d":"#ef6a52",background:confirm?"#ef6a52":"rgba(10,12,8,.6)",borderColor:"#7a3a2e"}} onClick={del}>{confirm?"CONFERMA: ELIMINA":"ELIMINA CLIP"}</button>
      <button style={{...BT,position:"absolute",left:16,top:718,width:172,height:72,fontSize:22}} onClick={()=>goShot(sel-1)} disabled={!shots.length||sel===0}>‹ PREVIOUS</button>
      <button style={{...BT,position:"absolute",right:16,top:718,width:172,height:72,fontSize:22}} onClick={()=>goShot(sel+1)} disabled={!shots.length||sel>=shots.length-1}>NEXT ›</button>
      {shots.length>0&&<button style={{...BT,position:"absolute",left:16,top:680,width:358,height:36,fontSize:14,borderColor:"#38412a",color:"#9aa07a"}} onClick={()=>goShot(sel)}>RIVEDI IL COLPO (2 s PRIMA)</button>}
    </div>
    </div></div></Overlay>
  )
}
