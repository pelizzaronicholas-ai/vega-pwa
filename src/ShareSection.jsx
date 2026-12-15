import { useState } from "react"
import { loadShare } from "./share.js"
import { t } from "./i18n.js"

const box = { border:"1px solid #38412a", padding:14, marginBottom:12, fontFamily:"'Share Tech Mono',monospace", fontSize:13 }
const link = { height:36, padding:"0 12px", border:"1px solid #4a5535", background:"transparent", color:"inherit", fontFamily:"inherit", cursor:"pointer", marginTop:8 }

// Spunta del consenso: compare nell'editor del profilo (invio al salvataggio) e in Setup (revoca)
export default function ShareSection({ onConsent }){
  const [data, setData] = useState(()=>loadShare(window.localStorage))
  const [showPrivacy, setShowPrivacy] = useState(false)
  return(
    <div style={box}>
      <label style={{display:"flex",gap:10,alignItems:"center",minHeight:44}}>
        <input type="checkbox" checked={data.consent} onChange={e=>setData(onConsent(e.target.checked))} style={{width:22,height:22,flexShrink:0}}/>
        <span><b>{t("Migliora VEGA")}</b>{t(": quando salvo, invia profilo arma e punti di truing, senza nome né posizione")}</span>
      </label>
      {data.uid&&<div style={{marginTop:4,opacity:.5,fontSize:10,wordBreak:"break-all"}}>{t("Codice anonimo:")} {data.uid}</div>}
      <button type="button" style={link} onClick={()=>setShowPrivacy(v=>!v)}>PRIVACY</button>
      {showPrivacy&&<iframe title={t("Informativa privacy")} src="./privacy.html" style={{width:"100%",height:380,border:0,marginTop:8,background:"#fff"}}/>}
    </div>
  )
}
