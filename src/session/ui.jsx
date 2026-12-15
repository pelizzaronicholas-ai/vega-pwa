import { useState, useEffect, useRef } from "react"

export const GRN="#c6d46a", RED="#ef4b3a", BLUE="#4aa3ff", YEL="#ffd23f", AMB="#ffb020", CYN="#8fb8c4"
export const f=(n,d=1)=>n==null||isNaN(n)?"—":Number(n).toFixed(d).replace(".",",")
export const sg=(n,d=2)=>n==null||isNaN(n)?"—":(n>=0?"+":"")+f(n,d)
const conv=(moa,unit)=>unit==="MOA"?moa:moa/3.4377
export const ulab=(unit)=>unit==="MOA"?"MOA":"mrad"
export const ang=(moa,unit,d=1)=>moa==null?"n.d.":f(conv(moa,unit),d)+" "+ulab(unit)   // angolo interno in MOA -> unità scelta nel Setup
export const elev=(moa,unit)=>moa==null?"—":sg(conv(moa,unit))
export const wind=(moa,unit)=>{if(moa==null)return "—";const v=conv(moa,unit),s=f(Math.abs(v));return +Math.abs(v).toFixed(2)===0?s:`${s} ${v>0?"DX":"SX"}`}
export const clock=(ms)=>{const s=Math.max(0,Math.floor(ms/1000));return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
export const secs=(ms)=>f(ms/1000,2)

// impostazioni grafiche salvate (trasparenza overlay, soglia audio)
const KEY="vega_session_ui_v1"
export const loadUi=()=>{try{return {op:.9,thr:.5,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return {op:.9,thr:.5}}}
export const saveUi=(u)=>{try{localStorage.setItem(KEY,JSON.stringify(u))}catch(e){}}

// stage a coordinate fisse (come nel mockup) scalato per adattarsi allo schermo
export function useFit(ref,W,H){
  const [s,setS]=useState({k:1,w:W,h:H})
  useEffect(()=>{
    const el=ref.current; if(!el)return
    const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(w&&h)setS({k:Math.min(w/W,h/H,1),w,h})}
    fit(); const ro=new ResizeObserver(fit); ro.observe(el); return()=>ro.disconnect()
  },[ref,W,H])
  return s
}
export const stageStyle=(s,W,H)=>({position:"absolute",left:(s.w-W*s.k)/2,top:(s.h-H*s.k)/2,width:W,height:H,transform:`scale(${s.k})`,transformOrigin:"0 0"})

export const TS={textShadow:"0 1px 3px rgba(0,0,0,.9),0 0 8px rgba(0,0,0,.6)"}
export const LB={font:"600 13px 'Barlow Condensed',sans-serif",letterSpacing:".14em",color:"#d9dfb8"}
export const NUM=(sz,c="#fff")=>({font:`400 ${sz}px/1 'Saira Stencil One',sans-serif`,color:c,whiteSpace:"nowrap"})
export const BT={boxSizing:"border-box",border:`2px solid ${GRN}`,background:"rgba(10,12,8,.6)",color:GRN,font:"700 18px 'Barlow Condensed',sans-serif",letterSpacing:".1em",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",padding:0}

const IC={
  cant:<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="2.2" aria-hidden="true"><circle cx="15" cy="15" r="12"/><line x1="5" y1="19" x2="25" y2="11" stroke={BLUE}/></svg>,
  stab:<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="2.2" aria-hidden="true"><circle cx="15" cy="15" r="11"/><line x1="15" y1="1" x2="15" y2="9"/><line x1="15" y1="21" x2="15" y2="29"/><line x1="1" y1="15" x2="9" y2="15"/><line x1="21" y1="15" x2="29" y2="15"/></svg>,
  barrel:<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" strokeWidth="2.2" aria-hidden="true"><line x1="3" y1="22" x2="27" y2="12"/><line x1="3" y1="26" x2="27" y2="26" strokeDasharray="3 3"/></svg>,
}
// le tre icone con valori: cant °, stabilità MOA, inclinazione canna °
export function Trio({c,s,b,size=22}){
  const one=(k,v)=><div key={k} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,minWidth:70}}>{IC[k]}<div style={NUM(size)}>{v}</div></div>
  return <div style={{display:"flex",gap:6,...TS}}>{one("cant",c)}{one("stab",s)}{one("barrel",b)}</div>
}
// Slider a puntatore: la posizione si calcola da getBoundingClientRect (tiene conto della scala del palco),
// quindi il pallino segue il dito senza offset. Area di tocco alta 48 px, capture del puntatore durante il trascinamento.
export function Slider({value,min,max,step,onChange,width="100%"}){
  const tr=useRef(null)
  const pct=(value-min)/(max-min)
  const setFrom=(cx)=>{
    const r=tr.current.getBoundingClientRect(); if(!r.width)return
    let p=Math.max(0,Math.min(1,(cx-r.left)/r.width))
    let v=min+p*(max-min); v=Math.round(v/step)*step; v=Math.max(min,Math.min(max,+v.toFixed(4)))
    if(v!==value)onChange(v)
  }
  return (
    <div ref={tr} role="slider" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setFrom(e.clientX)}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))setFrom(e.clientX)}}
      style={{position:"relative",width,height:40,touchAction:"none",cursor:"pointer",userSelect:"none",WebkitUserSelect:"none"}}>
      <div style={{position:"absolute",left:0,right:0,top:17,height:6,borderRadius:3,background:"rgba(255,255,255,.28)"}}/>
      <div style={{position:"absolute",left:0,top:17,height:6,borderRadius:3,width:`${pct*100}%`,background:BLUE}}/>
      <div style={{position:"absolute",left:`${pct*100}%`,top:7,width:26,height:26,marginLeft:-13,borderRadius:"50%",background:"#fff",border:`2px solid ${BLUE}`,boxSizing:"border-box",boxShadow:"0 1px 4px rgba(0,0,0,.6)"}}/>
    </div>
  )
}
export function OpSlider({value,onChange,label="Trasparenza",width=130}){
  return (
    <div style={{width,...TS}}>
      <span style={{...LB,fontSize:11}}>{label} {Math.round(value*100)}%</span>
      <Slider value={value} min={0.15} max={1} step={0.05} onChange={onChange}/>
    </div>
  )
}
