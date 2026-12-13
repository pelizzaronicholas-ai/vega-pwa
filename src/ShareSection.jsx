import { useState } from "react"
import { DATA_URL } from "./config.js"
import { buildRecord, loadShare, saveShare, syncShare, setConsent, addProfiles } from "./share.js"

const box = { border:"1px solid #38412a", padding:14, marginBottom:12, fontFamily:"'Share Tech Mono',monospace", fontSize:13 }
const field = { flex:1, minWidth:0, height:44, border:"1px solid #4a5535", background:"transparent", color:"inherit", padding:"0 10px", fontSize:16, outline:0 }
const btn = { height:44, padding:"0 14px", border:"1px solid #4a5535", background:"transparent", color:"inherit", fontFamily:"inherit", cursor:"pointer" }

// context(dist) → dati di arma/meteo e previsione del solver non tarato
export default function ShareSection({ unit, context, profiles }){
  const [data, setData] = useState(()=>loadShare(window.localStorage))
  const [dist, setDist] = useState("")
  const [meas, setMeas] = useState("")
  const [msg, setMsg] = useState("")
  const [showPrivacy, setShowPrivacy] = useState(false)

  const send = async next => { saveShare(window.localStorage, next); setData(await syncShare(window.localStorage, DATA_URL, window.fetch.bind(window))) }

  const toggle = () => {
    const cur = loadShare(window.localStorage)
    const next = addProfiles(setConsent(cur, !cur.consent), profiles)
    setData(next); send(next)
  }
  const submit = e => {
    e.preventDefault()
    const d = +dist.replace(",", "."), m = +meas.replace(",", ".")
    const rec = meas.trim() && buildRecord({ ...context(d), uid:data.uid, dist:d, measuredMrad: unit==="MOA" ? m/3.4377 : m })
    if(!rec){ setMsg("Controlla distanza e alzo"); return }
    const cur = loadShare(window.localStorage)
    const next = { ...cur, queue:[...cur.queue, rec] }
    setData(next); setDist(""); setMeas("")
    setMsg(DATA_URL ? "Invio..." : "Salvato sul telefono: l'invio non è ancora attivo")
    send(next).then(()=>DATA_URL && setMsg("Fatto"))
  }

  return(
    <div style={box}>
      <div style={{fontWeight:700,letterSpacing:".08em",marginBottom:10}}>MIGLIORA VEGA</div>
      <label style={{display:"flex",gap:10,alignItems:"center",minHeight:44}}>
        <input type="checkbox" checked={data.consent} onChange={toggle} style={{width:22,height:22}}/>
        <span>Condivido i miei profili arma e i risultati che inserisco qui, senza nome né posizione</span>
      </label>
      {data.consent&&(
        <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:8,marginTop:8}}>
          <div>Dopo aver colpito il bersaglio, con meteo e profilo aggiornati:</div>
          <div style={{display:"flex",gap:8}}>
            <input style={field} inputMode="decimal" placeholder="distanza m" aria-label="Distanza del risultato" value={dist} onChange={e=>setDist(e.target.value)}/>
            <input style={field} inputMode="decimal" placeholder={`alzo usato ${unit}`} aria-label="Alzo usato" value={meas} onChange={e=>setMeas(e.target.value)}/>
          </div>
          <button type="submit" style={btn}>INVIA RISULTATO</button>
        </form>
      )}
      <div style={{marginTop:8,opacity:.7}}>Inviati: {data.sent} · in attesa: {data.queue.length}{msg&&` · ${msg}`}</div>
      {data.uid&&<div style={{marginTop:4,opacity:.5,fontSize:10,wordBreak:"break-all"}}>Codice anonimo: {data.uid}</div>}
      <div style={{display:"flex",gap:8,marginTop:8,flexWrap:"wrap"}}>
        <button style={btn} onClick={()=>setShowPrivacy(v=>!v)}>PRIVACY</button>
        {data.queue.length>0&&<button style={btn} onClick={()=>{const next={...loadShare(window.localStorage),queue:[]};saveShare(window.localStorage,next);setData(next)}}>SVUOTA CODA</button>}
      </div>
      {showPrivacy&&<iframe title="Informativa privacy" src="./privacy.html" style={{width:"100%",height:380,border:0,marginTop:8,background:"#fff"}}/>}
    </div>
  )
}
