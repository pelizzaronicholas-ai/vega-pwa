import { useState, useEffect, useRef } from "react"
import { LETTERS, setTarget, holdPoint, traceStats, applyImu, makeTrace } from "./reticle.js"
import { parseDistances } from "./stageCard.js"
import { t, speechLocale } from "./i18n.js"

const KEY_TRACES = "vega_traces_v1"
const mono = "'Share Tech Mono',monospace"
const C = { line:"#5c6540", ring:"#3a4228", dim:"#9aa07a", sand:"#dccfa6", olive:"#c6d46a", cyn:"#00d4ff", amb:"#ffaa00", red:"#ff5a4a" }
const btn = { height:44, padding:"0 14px", border:"1px solid #4a5535", background:"transparent", color:C.sand, fontFamily:mono, fontSize:14, cursor:"pointer" }
const on = { ...btn, background:C.olive, borderColor:C.olive, color:"#12150d", fontWeight:700 }

export const loadTraces = () => { try{ return JSON.parse(localStorage.getItem(KEY_TRACES)||"[]") }catch{ return [] } }
export const saveTraces = list => { try{ localStorage.setItem(KEY_TRACES, JSON.stringify(list)) }catch{/* memoria piena */} }

// Scala "tonda": passo delle tacche e fondo scala per il valore massimo da mostrare
function scaleFor(max){
  const step = [0.5,1,2,5,10,20,50].find(s=>max<=s*5) ?? 100
  return { step, full: step*Math.max(2, Math.ceil(max*1.12/step)) }
}

function Grid({ full, step, unit, cy=170, h=340 }){
  const k = 160/full
  const marks = []
  for(let v=step; v<=Math.max(full,(h-10-cy)/k)+1e-9; v+=step) marks.push(v)
  return(
    <g>
      <line x1="170" y1="10" x2="170" y2={h-10} stroke={C.line}/>
      <line x1="10" y1={cy} x2="330" y2={cy} stroke={C.line}/>
      {marks.map(v=>(
        <g key={v}>
          {cy+v*k<=h-10&&<line x1="163" x2="177" y1={cy+v*k} y2={cy+v*k} stroke={C.line}/>}
          {cy-v*k>=10&&<line x1="163" x2="177" y1={cy-v*k} y2={cy-v*k} stroke={C.line}/>}
          {v<=full+1e-9&&<line y1={cy-5} y2={cy+5} x1={170+v*k} x2={170+v*k} stroke={C.line}/>}
          {v<=full+1e-9&&<line y1={cy-5} y2={cy+5} x1={170-v*k} x2={170-v*k} stroke={C.line}/>}
          {cy+v*k<=h-10&&<text x="180" y={cy+v*k+4} fontSize="10" fill={C.dim}>{v}</text>}
        </g>
      ))}
      <text x="12" y="22" fontSize="11" fill={C.dim}>{unit==="MOA"?"MOA":"mrad"}</text>
    </g>
  )
}

const Reticle = ({ label, h=340, children }) => (
  <svg viewBox={`0 0 340 ${h}`} role="img" aria-label={label} style={{width:"100%",maxWidth:420,alignSelf:"center",background:"#0d0f09",border:"1px solid #38412a"}}>{children}</svg>
)

function Holds({ rows, unit, selected, onSelect }){
  const pts = rows.filter(r=>r.sol).map(r=>({ ...r, ...holdPoint(r.e, r.w) }))
  const up = Math.max(0, ...pts.map(p=>-p.y)), down = Math.max(1, ...pts.map(p=>p.y))
  const side = Math.max(0, ...pts.map(p=>Math.abs(p.x)))
  // la croce sale quando le hold sono quasi tutte sotto: piu spazio dove servono i punti
  const h = 400, cy = Math.min(h/2, Math.max(70, h*(up+down*.12)/(up+down*1.12)))
  const k = Math.min(150/Math.max(side,1e-9), (h-30-cy)/down, up ? (cy-30)/up : 1e9)
  const { full, step } = scaleFor(160/k/1.12)
  const kk = 160/full
  return(
    <Reticle label={t("Reticolo con i punti di hold dei bersagli")} h={h}>
      <Grid full={full} step={step} unit={unit} cy={cy} h={h}/>
      {pts.map((p,i)=>{
        const cx=170+p.x*kk, py=cy+p.y*kk, sel=p.id===selected, right=i%2===0
        return(
          <g key={p.id} onClick={()=>onSelect(p)} style={{cursor:"pointer"}}>
            <circle cx={cx} cy={py} r={sel?6:4} fill={sel?C.amb:C.cyn}/>
            <line x1={cx} y1={py} x2={cx+(right?20:-20)} y2={py} stroke={C.ring}/>
            <text x={cx+(right?23:-23)} y={py+5} fontSize="15" fontWeight="700" textAnchor={right?"start":"end"} fill={sel?C.amb:C.sand}>{p.id}</text>
          </g>
        )
      })}
    </Reticle>
  )
}

const fmt = (v,d=1) => v==null ? "--" : v.toFixed(d)

function TraceView({ session }){
  const shot = session.shots.at(-1) ?? null
  const raw = session.samples
  const ref = (shot==null ? raw : raw.filter(p=>p[0]<=shot))
  const tail = ref.filter(p=>p[0]>=(ref.at(-1)?.[0]??0)-1000)
  const mid = i => tail.length ? tail.reduce((a,p)=>a+p[i],0)/tail.length : 0
  const mx = mid(1), my = mid(2)
  const s = raw.map(p=>[p[0], p[1]-mx, p[2]-my, p[3]])
  const before = shot==null ? s : s.filter(p=>p[0]<=shot)
  const after = shot==null ? [] : s.filter(p=>p[0]>=shot && p[0]<=shot+400)
  const last = before.length ? before.at(-1)[0] : 0
  const { full, step } = scaleFor(Math.max(1, ...before.slice(-500).map(p=>Math.max(Math.abs(p[1]),Math.abs(p[2])))))
  const k = 160/full
  const line = list => list.map(p=>`${(170+p[1]*k).toFixed(1)},${(170-p[2]*k).toFixed(1)}`).join(" ")
  const head = s.at(-1), at = before.at(-1)
  const st = traceStats(s, shot)
  return(
    <>
      <Reticle label={t("Traccia del movimento della volata")}>
        <Grid full={full} step={step} unit="MRAD"/>
        <polyline points={line(before.slice(-500))} fill="none" stroke={C.olive} strokeWidth="1.2" opacity=".45"/>
        <polyline points={line(before.filter(p=>p[0]>=last-1000))} fill="none" stroke={C.cyn} strokeWidth="1.8"/>
        {after.length>1&&<polyline points={line(after)} fill="none" stroke={C.amb} strokeWidth="1.6" strokeDasharray="4 3"/>}
        {shot!=null&&at&&<circle cx={170+at[1]*k} cy={170-at[2]*k} r="7" fill={C.red} stroke="#fff" strokeWidth="1.5"/>}
        {shot==null&&head&&<circle cx={170+head[1]*k} cy={170-head[2]*k} r="6" fill={C.cyn}/>}
      </Reticle>
      <div style={{display:"flex",gap:8}}>
        {[[t("OSCILLAZIONE"),fmt(st.wobble),"mrad"],[t("ALLO SPARO"),fmt(st.atShot),"mrad"],[t("TEMPO MIRA"),fmt(st.seconds),"s"],["CANT",fmt(head?.[3]),"°"]].map(([l,v,u])=>(
          <div key={l} style={{flex:1,border:"1px solid #38412a",padding:"6px 6px",minWidth:0}}>
            <div style={{fontSize:9,color:C.dim}}>{l}</div>
            <div style={{fontSize:18,color:C.sand}}>{v}<span style={{fontSize:10,color:C.dim}}> {u}</span></div>
          </div>
        ))}
      </div>
    </>
  )
}

const emptySession = () => ({ samples:[], shots:[] })

function Trace({ imuRef, send, visorOn, note }){
  const [session, setSession] = useState(emptySession)
  const [mode, setMode] = useState(null)        // null | "rec" | "demo"
  const [status, setStatus] = useState("")
  const [saved, setSaved] = useState(loadTraces)
  const sessionRef = useRef(session); sessionRef.current = session
  const demoRef = useRef(null)

  const stopSources = () => { clearInterval(demoRef.current); imuRef.current = null }
  useEffect(()=>{                              // sessioni salvate dal visore mentre si e' qui
    const refresh = () => setSaved(loadTraces())
    window.addEventListener("vega-traces", refresh)
    return ()=>window.removeEventListener("vega-traces", refresh)
  },[])
  useEffect(()=>()=>{ if(imuRef.current) send({t:"rec",on:0}); stopSources() },[])

  const feed = m => {
    if(m.err){ setStatus(t("Il visore non ha il sensore di movimento (IMU)")); setMode(null); imuRef.current=null; return }
    if(m.cal!=null){ setStatus(m.cal?t("Sensore pronto: mira e spara"):t("Tieni il fucile fermo...")); return }
    sessionRef.current = applyImu(sessionRef.current, m); setSession(sessionRef.current)
  }
  const start = () => {
    stopSources(); sessionRef.current=emptySession(); setSession(sessionRef.current)
    imuRef.current=feed; setMode("rec"); setStatus(t("Attendo il visore...")); send({t:"rec",on:1})
  }
  const demo = () => {
    stopSources(); sessionRef.current=emptySession(); setMode("demo"); setStatus(t("DEMO: movimento simulato, non viene salvato"))
    let ms=0, x=250, y=-180, vx=0, vy=0
    demoRef.current=setInterval(()=>{
      const batch=[]
      for(let i=0;i<5;i++){
        ms+=20; vx=vx*.8+(Math.random()-.5)*14-x*.012; vy=vy*.8+(Math.random()-.5)*14-y*.012; x+=vx; y+=vy
        batch.push([ms, Math.round(x), Math.round(y), Math.round(Math.sin(ms/900)*8)])
      }
      feed({s:batch})
      if(ms===4000) feed({shot:ms})
      if(ms>=4400){ clearInterval(demoRef.current); setMode(null) }
    },100)
  }
  const stop = () => {
    if(mode==="rec"){
      send({t:"rec",on:0})
      const s=sessionRef.current
      if(s.samples.length>1){
        const list=[makeTrace(s,note),...loadTraces()].slice(0,20); saveTraces(list); setSaved(list); setStatus(t("Sessione salvata sul telefono"))
      }else setStatus(t("Nessun dato ricevuto dal visore"))
    }
    stopSources(); setMode(null)
  }
  const open = item => { stopSources(); setMode(null); sessionRef.current=item; setSession(item); setStatus(t("Sessione ")+new Date(item.date).toLocaleString(speechLocale())) }
  const remove = id => { const list=loadTraces().filter(x=>x.id!==id); saveTraces(list); setSaved(list) }

  return(
    <>
      <TraceView session={session}/>
      {status&&<div style={{fontSize:12,color:C.amb}}>{status}</div>}
      <div style={{display:"flex",gap:8}}>
        {mode
          ? <button style={{...on,flex:1,height:56}} onClick={stop}>{t("■ FERMA")}</button>
          : <button style={{...on,flex:1,height:56,opacity:visorOn?1:.4}} disabled={!visorOn} onClick={start}>{t("● AVVIA CATTURA")}</button>}
        {!mode&&<button style={{...btn,height:56}} onClick={demo}>DEMO</button>}
      </div>
      {!visorOn&&<div style={{fontSize:12,color:C.dim}}>{t("Per la cattura collega un visore con sensore di movimento.")}</div>}
      <div style={{fontSize:11,color:C.dim,letterSpacing:".1em",marginTop:6}}>{t("SESSIONI SALVATE SUL TELEFONO")}</div>
      {!saved.length&&<div style={{fontSize:12,color:C.dim}}>{t("Nessuna")}</div>}
      {saved.map(x=>(
        <div key={x.id} style={{display:"flex",gap:8,alignItems:"center"}}>
          <button style={{...btn,flex:1,textAlign:"left",fontSize:12}} onClick={()=>open(x)}>
            {new Date(x.date).toLocaleString(speechLocale(),{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})} · {x.note} · {x.shots.length} {t("colpi")}
          </button>
          <button style={btn} aria-label={t("Elimina sessione")} onClick={()=>remove(x.id)}>×</button>
        </div>
      ))}
    </>
  )
}

function StageCards({ cards, unit, windText, onToggle, onAdd, onDelete }){
  const [name, setName] = useState("")
  const [text, setText] = useState("")
  const u = unit==="MOA" ? "MOA" : "mrad"
  const field = { minWidth:0, height:44, border:"1px solid #4a5535", background:"transparent", color:C.sand, padding:"0 10px", fontFamily:mono, fontSize:16, outline:0 }
  const add = e => {
    e.preventDefault()
    const dists = parseDistances(text)
    if(!dists.length) return
    onAdd(name.trim(), dists); setName(""); setText("")
  }
  return(
    <>
      <div style={{fontSize:11,color:C.dim}}>{t("Ogni stage salvato diventa una schermata sul visore.")} {windText}</div>
      <form onSubmit={add} style={{display:"flex",flexDirection:"column",gap:8}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder={t("nome stage (facoltativo)")} aria-label={t("Nome stage")} style={field}/>
        <div style={{display:"flex",gap:8}}>
          <input value={text} onChange={e=>setText(e.target.value)} placeholder={t("distanze: 75 100 125")} aria-label={t("Distanze dello stage")} style={{...field,flex:1}}/>
          <button type="submit" style={on}>+ STAGE</button>
        </div>
      </form>
      {!cards.length&&<div style={{fontSize:12,color:C.dim}}>{t("Nessuno stage tuo: scrivi le distanze qui sopra o salva uno stage nell'editor.")}</div>}
      {cards.map(s=>(
        <div key={s.id} style={{border:"1px solid #38412a",padding:8}}>
          <div style={{display:"flex",gap:8,alignItems:"center",justifyContent:"space-between"}}>
            <div style={{flex:1,minWidth:0}}>
              <b style={{color:C.sand,fontSize:13}}>{s.name}</b>
              <div style={{fontSize:11,color:s.on?C.olive:C.amb}}>{s.on?t("✓ sul visore"):t("tolto dal visore")}</div>
            </div>
            <button style={{...btn,borderColor:C.red,color:C.red}} aria-label={t("Elimina {0}", s.name)} onClick={()=>onDelete(s.id)}>×</button>
            <button style={s.on?btn:on} onClick={()=>onToggle(s.id)}>{s.on?t("TOGLI"):t("RIPRENDI")}</button>
          </div>
          {s.rows.map((r,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:13,color:C.sand,padding:"2px 0",opacity:s.on?1:.45}}>
              <span>{r.label} · {r.dist} m</span>
              <span>{r.sol ? `${r.e<0?t("GIÙ"):t("SU")} ${Math.abs(r.e).toFixed(2)} · ${r.w>0?t("DX"):r.w<0?t("SX"):""} ${Math.abs(r.w).toFixed(2)} ${u}` : "--"}</span>
            </div>
          ))}
        </div>
      ))}
    </>
  )
}

export default function ReticleTab({ rows, unit, windText, targets, setTargets, selected, onSelect, stage, imuRef, send, visorOn, note, cards, onToggleCard, onAddStage, onDeleteStage }){
  const [view, setView] = useState("hold")
  const [input, setInput] = useState("")
  const add = e => {
    e.preventDefault()
    const d = Math.round(+input.replace(",", "."))
    const r = setTarget(targets, d)
    if(r.id){ setTargets(r.list); setInput(""); onSelect({ id:r.id, dist:d }) }
  }
  const fromStage = () => setTargets(stage.targets.slice(0,LETTERS.length).map((t,i)=>({ id:LETTERS[i], dist:t.dist })))
  const u = unit==="MOA" ? "MOA" : "mrad"
  return(
    <div style={{display:"flex",flexDirection:"column",gap:10,fontFamily:mono}}>
      <div style={{display:"flex",gap:8}}>
        <button style={{...(view==="hold"?on:btn),flex:1}} onClick={()=>setView("hold")}>HOLD</button>
        <button style={{...(view==="trace"?on:btn),flex:1}} onClick={()=>setView("trace")}>{t("TRACCIA")}</button>
        <button style={{...(view==="card"?on:btn),flex:1}} onClick={()=>setView("card")}>{t("CARD STAGE")}</button>
      </div>
      {view==="trace"&&<Trace imuRef={imuRef} send={send} visorOn={visorOn} note={note}/>}
      {view==="card"&&<StageCards cards={cards} unit={unit} windText={windText} onToggle={onToggleCard} onAdd={onAddStage} onDelete={onDeleteStage}/>}
      {view==="hold"&&(
        <>
          <Holds rows={rows} unit={unit} selected={selected} onSelect={onSelect}/>
          <div style={{fontSize:11,color:C.dim}}>{t("Metti il bersaglio sul punto con la sua lettera.")} {windText}</div>
          <form onSubmit={add} style={{display:"flex",gap:8}}>
            <input inputMode="numeric" value={input} onChange={e=>setInput(e.target.value)} placeholder={t("distanza m")} aria-label={t("Distanza nuovo bersaglio")}
              style={{flex:1,minWidth:0,height:44,border:"1px solid #4a5535",background:"transparent",color:C.sand,padding:"0 10px",fontFamily:mono,fontSize:16,outline:0}}/>
            <button type="submit" style={on}>{t("+ BERSAGLIO")}</button>
          </form>
          <div style={{fontSize:11,color:C.dim}}>{t("A voce: «bersaglio 75», «bersaglio B 120», «cancella bersagli»")}</div>
          {rows.map(r=>(
            <div key={r.id} style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>onSelect(r)} style={{...btn,flex:1,display:"flex",justifyContent:"space-between",alignItems:"center",borderColor:r.id===selected?C.amb:"#4a5535"}}>
                <b style={{color:r.id===selected?C.amb:C.sand}}>{r.id} · {r.dist} m</b>
                <span style={{fontSize:13}}>{r.sol ? `${r.e<0?t("GIÙ"):t("SU")} ${Math.abs(r.e).toFixed(2)} · ${r.w>0?t("DX"):r.w<0?t("SX"):""} ${Math.abs(r.w).toFixed(2)} ${u}` : "--"}</span>
              </button>
              <button style={btn} aria-label={t("Togli bersaglio {0}", r.id)} onClick={()=>setTargets(targets.filter(t=>t.id!==r.id))}>×</button>
            </div>
          ))}
          <div style={{display:"flex",gap:8}}>
            {stage&&<button style={{...btn,flex:1}} onClick={fromStage}>{t("CARICA DA STAGE")}</button>}
            {targets.length>0&&<button style={{...btn,flex:1}} onClick={()=>setTargets([])}>{t("SVUOTA")}</button>}
          </div>
        </>
      )}
    </div>
  )
}
