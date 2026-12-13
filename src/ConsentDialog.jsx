import { useState } from "react"

const btn = { flex:1, height:48, border:"1px solid #4a5535", background:"transparent", color:"inherit", fontFamily:"inherit", cursor:"pointer" }

export default function ConsentDialog({ onAnswer }){
  const [privacy, setPrivacy] = useState(false)
  return(
    <div role="dialog" aria-modal="true" aria-label="Condivisione dati" style={{position:"fixed",inset:0,zIndex:9999,background:"rgba(0,0,0,.8)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{width:"100%",maxWidth:420,maxHeight:"90vh",overflow:"auto",background:"#14180f",color:"#e8f0e8",border:"1px solid #4a5535",padding:18,fontFamily:"'Share Tech Mono',monospace",fontSize:14,lineHeight:1.5}}>
        <div style={{fontWeight:700,letterSpacing:".08em",marginBottom:10}}>MIGLIORA VEGA</div>
        <p style={{margin:"0 0 14px"}}>Vuoi condividere i tuoi profili arma (carabina, canna, ottica, munizione, V0) per migliorare i calcoli? Niente nome né posizione. Puoi cambiare idea in Setup.</p>
        <div style={{display:"flex",gap:8}}>
          <button style={btn} onClick={()=>onAnswer(false)}>NO</button>
          <button style={btn} onClick={()=>onAnswer(true)}>SÌ, CONDIVIDO</button>
        </div>
        <button style={{...btn,width:"100%",height:40,marginTop:8,flex:"none"}} onClick={()=>setPrivacy(v=>!v)}>PRIVACY</button>
        {privacy&&<iframe title="Informativa privacy" src="./privacy.html" style={{width:"100%",height:300,border:0,marginTop:8,background:"#fff"}}/>}
      </div>
    </div>
  )
}
