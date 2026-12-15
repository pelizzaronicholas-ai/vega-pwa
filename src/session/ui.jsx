import { useState, useEffect } from "react"

export const GRN="#c6d46a", RED="#ef4b3a", BLUE="#4aa3ff", YEL="#ffd23f", AMB="#ffb020", CYN="#8fb8c4"
export const f=(n,d=1)=>n==null||isNaN(n)?"—":Number(n).toFixed(d).replace(".",",")
export const sg=(n,d=2)=>n==null||isNaN(n)?"—":(n>=0?"+":"")+f(n,d)
const conv=(moa,unit)=>unit==="MOA"?moa:moa/3.4377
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
    const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(w&&h)setS({k:Math.min(w/W,h/H),w,h})}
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
export function OpSlider({value,onChange,label="Trasparenza",width=130}){
  return (
    <label style={{display:"block",width,...TS}}>
      <span style={{...LB,fontSize:11}}>{label} {Math.round(value*100)}%</span>
      <input type="range" min="0.15" max="1" step="0.05" value={value} onChange={e=>onChange(+e.target.value)} style={{width:"100%",height:34,display:"block",margin:0}}/>
    </label>
  )
}
