import { useEffect } from "react"
import { createPortal } from "react-dom"

// Schermo intero vero: montato direttamente su <body> (sopra intestazione, footer e barra tab dell'app),
// con viewport-fit=cover attivo solo finché è aperto (ripristinato all'uscita) per andare bordo a bordo.
export default function Overlay({children}){
  // NB: niente modifiche al meta viewport. Con ios.contentInset="always" il WebView è già ristretto alla safe area:
  // forzare viewport-fit=cover allarga il layout oltre l'area visibile e taglia il lato destro.
  useEffect(()=>{
    const bo=document.body.style.overflow; document.body.style.overflow="hidden"
    return()=>{ document.body.style.overflow=bo }
  },[])
  return createPortal(<div data-sess="1" style={{position:"fixed",left:0,top:0,right:0,bottom:0,zIndex:2147483000,background:"#000",overflow:"hidden",touchAction:"manipulation"}}>{children}</div>,document.body)
}
// Margini simmetrici: almeno 16 px ai lati e 8 px sopra/sotto (il WebView è già dentro la safe area), oppure la safe area se più grande
const SX="max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px),16px)"
const SY="max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px),8px)"
export const SAFE={position:"absolute",left:SX,right:SX,top:SY,bottom:SY}
