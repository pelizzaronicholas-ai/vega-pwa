import { useState } from "react"
import SessionBoundary from "./SessionBoundary.jsx"
import SessionProbe from "./SessionProbe.jsx"
import List from "./List.jsx"
import Capture from "./Capture.jsx"
import Detail from "./Detail.jsx"

// Unico punto di ingresso della Modalità Sessione (caricato in modo dinamico da App.jsx solo se il flag è acceso)
// info = valori VEGA in sola lettura (profilo, distanza, alzo, deriva, vento, timer)
export default function SessionTab({info}){
  const [view,setView]=useState({k:"list"})
  const go=(v)=>setView(v)
  let body
  if(view.k==="capture") body=<Capture info={info} onClose={(id)=>go(id?{k:"detail",id}:{k:"list"})}/>
  else if(view.k==="detail") body=<Detail id={view.id} info={info} onBack={()=>go({k:"list"})}/>
  else if(view.k==="probe") body=<div style={{height:"100%",overflowY:"auto"}}><button style={{minHeight:56,margin:12,padding:"0 16px",fontSize:15}} onClick={()=>go({k:"list"})}>‹ INDIETRO</button><SessionProbe/></div>
  else body=<List onNew={()=>go({k:"capture"})} onOpen={(id)=>go({k:"detail",id})} onProbe={()=>go({k:"probe"})}/>
  return <SessionBoundary><div style={{height:"100%",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>{body}</div></SessionBoundary>
}
