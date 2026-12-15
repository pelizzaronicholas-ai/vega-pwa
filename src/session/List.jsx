import { useState, useEffect } from "react"
import { listMeta, spaceInfo } from "./store.js"
import { GRN, RED, BT, f, clock } from "./ui.jsx"

const MESI=["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"]
const pad=n=>String(n).padStart(2,"0")

// Activity: calendario del mese + elenco verticale delle sessioni salvate
export default function List({onNew,onOpen,onProbe}){
  const [clips,setClips]=useState(null)
  const [space,setSpace]=useState(null)
  const [day,setDay]=useState(null)
  const [err,setErr]=useState(null)
  const now=new Date()
  useEffect(()=>{listMeta().then(setClips).catch(e=>{setErr(String(e&&e.message||e));setClips([])});spaceInfo().then(setSpace)},[])
  const y=now.getFullYear(), m=now.getMonth()
  const days=new Date(y,m+1,0).getDate(), lead=(new Date(y,m,1).getDay()+6)%7
  const has=new Set((clips||[]).filter(c=>{const d=new Date(c.created);return d.getFullYear()===y&&d.getMonth()===m}).map(c=>new Date(c.created).getDate()))
  const shown=(clips||[]).filter(c=>day==null||(new Date(c.created).getDate()===day&&new Date(c.created).getMonth()===m&&new Date(c.created).getFullYear()===y))
  return (
    <div style={{background:"#12150d",color:"#fff",minHeight:"100%",padding:"16px 16px 24px",boxSizing:"border-box",fontFamily:"'Share Tech Mono',monospace"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
        <span style={{font:"400 28px 'Saira Stencil One',sans-serif",color:GRN}}>Activity</span>
        <span style={{font:"600 16px 'Barlow Condensed',sans-serif",letterSpacing:".1em",color:"#9aa07a"}}>{MESI[m]} {y}</span>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",font:"600 12px 'Barlow Condensed',sans-serif",letterSpacing:".12em",color:"#9aa07a",textAlign:"center",margin:"12px 0 2px"}}>{["L","M","M","G","V","S","D"].map((d,i)=><div key={i}>{d}</div>)}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",color:"#dfe4c2"}}>
        {Array.from({length:lead},(_,i)=><div key={"l"+i}/>)}
        {Array.from({length:days},(_,i)=>{const d=i+1,sel=day===d
          return <button key={d} onClick={()=>setDay(sel?null:d)} aria-label={`giorno ${d}`} style={{background:sel?GRN:"transparent",color:sel?"#12150d":"#dfe4c2",border:"none",borderRadius:6,padding:"5px 0",minHeight:44,cursor:"pointer",font:"600 16px 'Barlow Condensed',sans-serif"}}>
            {d}<div style={{width:5,height:5,borderRadius:"50%",background:has.has(d)?(sel?"#12150d":GRN):"transparent",margin:"2px auto 0"}}/></button>})}
      </div>
      <div style={{height:1,background:"#38412a",margin:"10px -16px 6px"}}/>
      {clips==null&&<div style={{color:"#9aa07a",padding:16}}>Caricamento…</div>}
      {err&&<div style={{color:"#ffb020",fontSize:12}}>Archivio non leggibile: {err}</div>}
      {clips&&!shown.length&&<div style={{color:"#9aa07a",padding:"24px 0",textAlign:"center",font:"600 15px 'Barlow Condensed',sans-serif",letterSpacing:".08em"}}>{day?"NESSUNA SESSIONE IN QUESTO GIORNO":"NESSUNA SESSIONE REGISTRATA"}</div>}
      {shown.map(c=>{
        const d=new Date(c.created)
        return (
          <button key={c.id} onClick={()=>onOpen(c.id)} style={{display:"flex",gap:12,alignItems:"center",width:"100%",background:"transparent",border:"none",borderBottom:"1px solid #26301c",padding:"9px 0",minHeight:92,textAlign:"left",cursor:"pointer",color:"#fff"}}>
            <div style={{width:132,height:74,position:"relative",flexShrink:0,background:c.thumb?`#000 url(${c.thumb}) center/cover`:"linear-gradient(180deg,#8fa0a8 0%,#b9c3bd 46%,#5c6a45 46%,#2d351d 100%)"}}>
              <div style={{position:"absolute",left:"50%",top:"50%",width:30,height:30,margin:"-15px 0 0 -15px",borderRadius:"50%",background:"rgba(10,12,8,.65)",border:"2px solid #fff",boxSizing:"border-box"}}/>
              <div style={{position:"absolute",right:4,bottom:3,font:"600 12px 'Barlow Condensed',sans-serif",background:"rgba(0,0,0,.65)",padding:"0 4px"}}>{clock(c.durationMs)}</div></div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{font:"700 17px 'Barlow Condensed',sans-serif",letterSpacing:".06em"}}>{d.getDate()} {MESI[d.getMonth()].slice(0,3).toLowerCase()} {d.getFullYear()} · {pad(d.getHours())}:{pad(d.getMinutes())}</div>
              <div style={{font:"400 24px 'Saira Stencil One',sans-serif",color:GRN,marginTop:4}}>{c.shots.length} {c.shots.length===1?"colpo":"colpi"}</div>
              <div style={{font:"400 12px 'Share Tech Mono',monospace",color:"#9aa07a",marginTop:4,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.profile||"—"}{c.samples&&c.samples[0]?` · ${c.samples[0].d} m`:""}</div></div>
          </button>
        )
      })}
      <button style={{...BT,width:"100%",height:64,fontSize:19,marginTop:16}} onClick={onNew}><span style={{color:RED}}>●&nbsp;</span> NUOVA REGISTRAZIONE</button>
      <div style={{color:"#9aa07a",fontSize:12,marginTop:10}}>{space?`Spazio libero ${space.freeMB} MB · `:""}{clips?clips.length:0} clip salvate nell'app</div>
      <button style={{...BT,width:"100%",height:56,fontSize:14,marginTop:12,borderColor:"#38412a",color:"#9aa07a"}} onClick={onProbe}>DIAGNOSTICA DISPOSITIVO</button>
    </div>
  )
}
