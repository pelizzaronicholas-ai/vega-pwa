import { useState, useRef, useEffect, useCallback } from "react"

// FASE 0 — sonda: verifica cosa può fare davvero questo dispositivo prima di costruire la Modalità Sessione.
// Non tocca profili, solver o dati VEGA. Usa solo un database IndexedDB di prova ("vega_session_probe").

const GRN="#c6d46a", AMB="#f0b429", RED="#ef6a52", CYN="#8fb8c4"
const DB="vega_session_probe", STORE="clips"
const MIMES=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
const REC_MS=10000

const btn={minHeight:56,minWidth:56,padding:"0 16px",fontSize:16,fontWeight:700,border:`2px solid ${GRN}`,background:"transparent",color:GRN,borderRadius:8,cursor:"pointer",margin:"6px 6px 6px 0"}
const box={border:"1px solid rgba(198,212,106,.35)",borderRadius:8,padding:12,marginBottom:12}
const ok=(v)=>v===true?"✔":v===false?"✘":"–"

function openDb(){
  return new Promise((res,rej)=>{
    const r=indexedDB.open(DB,1)
    r.onupgradeneeded=()=>r.result.createObjectStore(STORE)
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error)
  })
}
const idbPut=async(k,v)=>{const d=await openDb();return new Promise((res,rej)=>{const tx=d.transaction(STORE,"readwrite");tx.objectStore(STORE).put(v,k);tx.oncomplete=()=>{d.close();res()};tx.onerror=()=>rej(tx.error)})}
const idbGet=async(k)=>{const d=await openDb();return new Promise((res,rej)=>{const r=d.transaction(STORE).objectStore(STORE).get(k);r.onsuccess=()=>{d.close();res(r.result)};r.onerror=()=>rej(r.error)})}
const idbDel=async()=>{const d=await openDb();return new Promise((res,rej)=>{const tx=d.transaction(STORE,"readwrite");tx.objectStore(STORE).clear();tx.oncomplete=()=>{d.close();res()};tx.onerror=()=>rej(tx.error)})}

export default function SessionProbe(){
  const [rep,setRep]=useState({})            // risultati strutturati (vanno nel report copiabile)
  const [log,setLog]=useState([])
  const [busy,setBusy]=useState("")
  const [clipUrl,setClipUrl]=useState(null)
  const [level,setLevel]=useState(0)
  const [orient,setOrient]=useState(null)
  const stream=useRef(null), prev=useRef(null), blob=useRef(null), audio=useRef(null)

  const put=useCallback((k,v)=>setRep(r=>({...r,[k]:v})),[])
  const say=useCallback((m,c)=>setLog(l=>[...l.slice(-60),{m,c:c||GRN,t:new Date().toLocaleTimeString("it-IT")}]),[])

  const stopStream=useCallback(()=>{
    stream.current?.getTracks().forEach(t=>t.stop()); stream.current=null
    try{audio.current?.ctx.close()}catch(e){}; audio.current=null
    if(prev.current) prev.current.srcObject=null
  },[])
  useEffect(()=>()=>{stopStream()},[stopStream])
  useEffect(()=>()=>{if(clipUrl)URL.revokeObjectURL(clipUrl)},[clipUrl])

  // 1) ambiente
  const env=useCallback(()=>{
    const cap=window.Capacitor
    const e={
      nativo: !!(cap&&cap.isNativePlatform&&cap.isNativePlatform()),
      piattaforma: cap&&cap.getPlatform?cap.getPlatform():"web",
      contestoSicuro: window.isSecureContext,
      getUserMedia: !!navigator.mediaDevices?.getUserMedia,
      MediaRecorder: typeof MediaRecorder!=="undefined",
      IndexedDB: !!window.indexedDB,
      storageEstimate: !!navigator.storage?.estimate,
      storagePersist: !!navigator.storage?.persist,
      richiestaPermessoOrientamento: typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function",
      richiestaPermessoMoto: typeof DeviceMotionEvent!=="undefined"&&typeof DeviceMotionEvent.requestPermission==="function",
      AudioContext: !!(window.AudioContext||window.webkitAudioContext),
      userAgent: navigator.userAgent,
      schermo: `${screen.width}x${screen.height} @${window.devicePixelRatio}`,
    }
    const mime={}
    if(e.MediaRecorder) for(const m of MIMES) mime[m]=MediaRecorder.isTypeSupported(m)
    put("ambiente",e); put("mimeSupportati",mime)
    say("Ambiente rilevato")
  },[put,say])
  useEffect(()=>{env()},[env])

  // 2) storage
  const storage=async()=>{
    setBusy("storage")
    try{
      const o={}
      if(navigator.storage?.estimate){const s=await navigator.storage.estimate();o.usatoMB=+(s.usage/1048576).toFixed(1);o.quotaMB=+(s.quota/1048576).toFixed(0)}
      if(navigator.storage?.persisted) o.giaPersistente=await navigator.storage.persisted()
      if(navigator.storage?.persist) o.persistenzaConcessa=await navigator.storage.persist()
      put("storage",o); say("Storage: "+JSON.stringify(o))
    }catch(e){put("storage",{errore:String(e)});say("Storage errore: "+e,RED)}
    setBusy("")
  }

  // 3) camera + microfono insieme
  const media=async()=>{
    setBusy("media"); stopStream()
    try{
      const t0=performance.now()
      const s=await navigator.mediaDevices.getUserMedia({
        video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}},
        audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},
      })
      stream.current=s
      const v=s.getVideoTracks()[0], a=s.getAudioTracks()[0]
      const o={tempoConcessioneMs:Math.round(performance.now()-t0),video:v?.getSettings?.(),audio:a?.getSettings?.(),
        videoLabel:v?.label,audioLabel:a?.label}
      put("media",o); say("Camera+microfono OK: "+(o.video?`${o.video.width}x${o.video.height}@${o.video.frameRate}`:"?"))
      if(prev.current){prev.current.srcObject=s;prev.current.muted=true;await prev.current.play().catch(()=>{})}
      // misuratore livello microfono + conteggio picchi (prova del rilevamento colpi)
      const AC=window.AudioContext||window.webkitAudioContext
      const ctx=new AC(); await ctx.resume().catch(()=>{})
      const src=ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks()))
      const an=ctx.createAnalyser(); an.fftSize=1024; src.connect(an)
      const buf=new Float32Array(an.fftSize)
      audio.current={ctx,an,buf,max:0,peaks:[],last:-1e9,t0:0,thr:0.35,raf:0}
      const loop=()=>{
        const A=audio.current; if(!A)return
        A.an.getFloatTimeDomainData(A.buf)
        let p=0; for(let i=0;i<A.buf.length;i++){const x=Math.abs(A.buf[i]);if(x>p)p=x}
        A.max=Math.max(A.max,p); setLevel(p)
        const now=performance.now()
        if(p>A.thr&&now-A.last>300&&A.t0){A.last=now;A.peaks.push(+(now-A.t0).toFixed(0))}
        A.raf=requestAnimationFrame(loop)
      }
      loop()
    }catch(e){
      put("media",{errore:`${e.name}: ${e.message}`}); say("Camera/microfono: "+e.name+" — "+e.message,RED)
    }
    setBusy("")
  }

  // 4) registrazione 10 s con misura del ritardo di avvio
  const record=async()=>{
    if(!stream.current){say("Prima premi 3) Camera + microfono",AMB);return}
    setBusy("rec"); blob.current=null; if(clipUrl){URL.revokeObjectURL(clipUrl);setClipUrl(null)}
    const mime=MIMES.find(m=>MediaRecorder.isTypeSupported(m))||""
    try{
      const rec=new MediaRecorder(stream.current,mime?{mimeType:mime}:undefined)
      const chunks=[]; const T={}
      const A=audio.current; if(A){A.peaks=[];A.max=0}
      rec.ondataavailable=e=>{if(e.data&&e.data.size){chunks.push(e.data);if(T.primo==null)T.primo=performance.now()}}
      const done=new Promise(r=>{rec.onstop=r})
      rec.onstart=()=>{T.start=performance.now(); if(A)A.t0=T.start}
      T.richiesta=performance.now()
      rec.start(1000)
      say("Registrazione in corso: batti le mani 2-3 volte (10 s)",AMB)
      await new Promise(r=>setTimeout(r,REC_MS))
      T.stopReq=performance.now(); rec.stop(); await done
      const b=new Blob(chunks,{type:rec.mimeType||mime||"video/mp4"}); blob.current=b
      const o={mimeUsato:rec.mimeType||mime,byte:b.size,MB:+(b.size/1048576).toFixed(2),
        ritardoStartMs:Math.round(T.start-T.richiesta),primoChunkMs:T.primo?Math.round(T.primo-T.richiesta):null,
        durataRealeMs:Math.round(performance.now()-T.richiesta),chunk:chunks.length,
        livelloMaxMic:A?+A.max.toFixed(3):null,picchiMic_msDaStartRec:A?[...A.peaks]:[]}
      if(A)A.t0=0
      put("registrazione",o); say(`Registrato ${o.MB} MB, ${o.chunk} chunk, ritardo start ${o.ritardoStartMs} ms, picchi mic: ${o.picchiMic_msDaStartRec.length}`)
      setClipUrl(URL.createObjectURL(b))
    }catch(e){put("registrazione",{errore:`${e.name}: ${e.message}`});say("Registrazione: "+e.message,RED)}
    setBusy("")
  }

  // 5) lettura del video registrato (durata, dimensioni)
  const onMeta=e=>{
    const v=e.target
    put("riproduzione",{durataDichiarata:v.duration,videoWidth:v.videoWidth,videoHeight:v.videoHeight,
      nota:!isFinite(v.duration)?"durata non dichiarata dal file (Infinity): in Fase 1 si userà la durata misurata":"ok"})
    say(`Riproduzione: ${v.videoWidth}x${v.videoHeight}, durata ${v.duration}`)
  }

  // 6) IndexedDB: salva il Blob, rileggilo, confronta
  const idb=async()=>{
    if(!blob.current){say("Prima registra (4)",AMB);return}
    setBusy("idb")
    try{
      const t0=performance.now()
      await idbPut("prova",blob.current)
      const tw=Math.round(performance.now()-t0)
      const back=await idbGet("prova")
      const o={salvatoMs:tw,riletto:!!back,byteOriginali:blob.current.size,byteLetti:back?.size,uguali:back?.size===blob.current.size,tipo:back?.type}
      if(back){ if(clipUrl)URL.revokeObjectURL(clipUrl); setClipUrl(URL.createObjectURL(back)); o.riprodottoDaIDB=true }
      put("indexedDB",o); say("IndexedDB: "+(o.uguali?"salvato e riletto, stessa dimensione":"DIFFERENZA di dimensione"),o.uguali?GRN:RED)
    }catch(e){put("indexedDB",{errore:`${e.name}: ${e.message}`});say("IndexedDB: "+e.message,RED)}
    setBusy("")
  }
  const idbCheckOnly=async()=>{ // dopo aver chiuso e riaperto l'app
    setBusy("idb2")
    try{
      const back=await idbGet("prova")
      const o={presenteDopoRiapertura:!!back,byte:back?.size}
      put("indexedDB_dopoRiapertura",o); say(back?`Dopo riapertura: clip presente (${(back.size/1048576).toFixed(2)} MB)`:"Dopo riapertura: clip ASSENTE",back?GRN:RED)
      if(back){if(clipUrl)URL.revokeObjectURL(clipUrl);setClipUrl(URL.createObjectURL(back))}
    }catch(e){say("IndexedDB: "+e.message,RED)}
    setBusy("")
  }
  const idbClear=async()=>{try{await idbDel();say("Clip di prova cancellata")}catch(e){say(e.message,RED)}}

  // 7) sensori di orientamento
  const sensors=async()=>{
    setBusy("sens")
    try{
      const o={}
      if(typeof DeviceMotionEvent!=="undefined"&&DeviceMotionEvent.requestPermission) o.permessoMoto=await DeviceMotionEvent.requestPermission()
      if(typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission) o.permessoOrientamento=await DeviceOrientationEvent.requestPermission()
      let n=0,tFirst=0,tLast=0,last=null,nM=0,aG=null
      const onO=e=>{const now=performance.now();if(!n)tFirst=now;tLast=now;n++;last={alpha:e.alpha,beta:e.beta,gamma:e.gamma,assoluto:e.absolute}}
      const onM=e=>{nM++;aG=e.accelerationIncludingGravity?{x:e.accelerationIncludingGravity.x,y:e.accelerationIncludingGravity.y,z:e.accelerationIncludingGravity.z}:null}
      window.addEventListener("deviceorientation",onO); window.addEventListener("devicemotion",onM)
      say("Misura sensori per 3 s: tieni il telefono fermo",AMB)
      await new Promise(r=>setTimeout(r,3000))
      window.removeEventListener("deviceorientation",onO); window.removeEventListener("devicemotion",onM)
      o.eventiOrientamento=n; o.frequenzaOrientamentoHz=n>1?+((n-1)/((tLast-tFirst)/1000)).toFixed(1):0
      o.eventiMoto=nM; o.ultimoOrientamento=last; o.accelerazioneConGravita=aG
      setOrient(last); put("sensori",o)
      say(`Sensori: orientamento ${o.frequenzaOrientamentoHz} Hz, moto ${nM} eventi`,n?GRN:RED)
    }catch(e){put("sensori",{errore:`${e.name}: ${e.message}`});say("Sensori: "+e.message,RED)}
    setBusy("")
  }

  const text=JSON.stringify(rep,null,2)
  const copy=async()=>{try{await navigator.clipboard.writeText(text);say("Report copiato")}catch(e){say("Copia non disponibile: seleziona il testo qui sotto",AMB)}}
  const B=({id,children,onClick})=><button style={{...btn,opacity:busy&&busy!==id?.5:1}} disabled={!!busy} onClick={onClick}>{busy===id?"…":children}</button>

  return (
    <div style={{padding:12,color:GRN,fontFamily:"'Share Tech Mono',monospace",fontSize:14,overflowY:"auto",height:"100%",boxSizing:"border-box"}}>
      <div style={{fontSize:18,fontWeight:700,marginBottom:4}}>SESSIONE — Fase 0: sonda dispositivo</div>
      <div style={{color:CYN,marginBottom:12}}>Verifica camera, microfono, registrazione, archivio e sensori. Non modifica profili né calcoli.</div>

      <div style={box}>
        <div style={{fontWeight:700}}>Ambiente</div>
        {rep.ambiente&&Object.entries(rep.ambiente).filter(([k])=>k!=="userAgent").map(([k,v])=>
          <div key={k}>{typeof v==="boolean"?ok(v):"•"} {k}: {typeof v==="boolean"?(v?"sì":"no"):String(v)}</div>)}
        <div style={{fontWeight:700,marginTop:8}}>Formati video supportati</div>
        {rep.mimeSupportati&&Object.entries(rep.mimeSupportati).map(([k,v])=><div key={k} style={{wordBreak:"break-all"}}>{ok(v)} {k}</div>)}
      </div>

      <div style={box}>
        <div style={{fontWeight:700,marginBottom:6}}>Passi (in ordine)</div>
        <B id="storage" onClick={storage}>1) Spazio</B>
        <B id="media" onClick={media}>2) Camera + microfono</B>
        <B id="rec" onClick={record}>3) Registra 10 s</B>
        <B id="idb" onClick={idb}>4) Salva e rileggi</B>
        <B id="sens" onClick={sensors}>5) Sensori</B>
        <B id="idb2" onClick={idbCheckOnly}>6) Dopo riapertura</B>
        <button style={{...btn,borderColor:AMB,color:AMB}} disabled={!!busy} onClick={idbClear}>Cancella clip prova</button>
        <div style={{marginTop:8}}>Livello microfono: <span style={{display:"inline-block",width:160,height:12,background:"rgba(198,212,106,.15)",verticalAlign:"middle"}}>
          <span style={{display:"block",height:12,width:`${Math.min(100,level*100)}%`,background:level>0.35?AMB:GRN}}/></span></div>
      </div>

      <div style={box}>
        <div style={{fontWeight:700}}>Anteprima camera</div>
        <video ref={prev} playsInline muted autoPlay style={{width:"100%",maxHeight:200,background:"#000",borderRadius:6}}/>
        <div style={{fontWeight:700,marginTop:8}}>Clip registrata</div>
        {clipUrl?<video src={clipUrl} controls playsInline onLoadedMetadata={onMeta} style={{width:"100%",maxHeight:240,background:"#000",borderRadius:6}}/>:<div style={{opacity:.6}}>nessuna clip</div>}
        {orient&&<div style={{marginTop:8}}>Orientamento: beta {orient.beta?.toFixed(1)}° gamma {orient.gamma?.toFixed(1)}°</div>}
      </div>

      <div style={box}>
        <div style={{fontWeight:700}}>Registro</div>
        {log.length===0&&<div style={{opacity:.6}}>—</div>}
        {log.map((l,i)=><div key={i} style={{color:l.c}}>[{l.t}] {l.m}</div>)}
      </div>

      <div style={box}>
        <div style={{fontWeight:700,marginBottom:6}}>Report da inviare</div>
        <button style={btn} onClick={copy}>COPIA REPORT</button>
        <textarea readOnly value={text} onFocus={e=>e.target.select()} style={{width:"100%",height:160,background:"#000",color:GRN,fontFamily:"monospace",fontSize:11,boxSizing:"border-box"}}/>
      </div>
    </div>
  )
}
