import { useEffect } from "react"
import { createPortal } from "react-dom"

// Schermo intero vero: montato direttamente su <body> (sopra intestazione, footer e barra tab dell'app),
// con viewport-fit=cover attivo solo finché è aperto (ripristinato all'uscita) per andare bordo a bordo.
export default function Overlay({children}){
  useEffect(()=>{
    const m=document.querySelector('meta[name="viewport"]'); const prev=m&&m.getAttribute("content")
    if(m&&!/viewport-fit/.test(prev))m.setAttribute("content",prev+", viewport-fit=cover")
    const bo=document.body.style.overflow; document.body.style.overflow="hidden"
    return()=>{ if(m&&prev!=null)m.setAttribute("content",prev); document.body.style.overflow=bo }
  },[])
  return createPortal(<div data-sess="1" style={{position:"fixed",left:0,top:0,width:"100vw",height:"100vh",zIndex:2147483000,background:"#000",overflow:"hidden",touchAction:"manipulation"}}>{children}</div>,document.body)
}
export const SAFE={position:"absolute",left:"env(safe-area-inset-left,0px)",right:"env(safe-area-inset-right,0px)",top:"env(safe-area-inset-top,0px)",bottom:"env(safe-area-inset-bottom,0px)"}
