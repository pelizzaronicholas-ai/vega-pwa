import React from "react"

// Isola la Modalità Sessione: se qualcosa va storto qui dentro, il resto di VEGA continua a funzionare
export default class SessionBoundary extends React.Component {
  constructor(p){ super(p); this.state = { err:null } }
  static getDerivedStateFromError(err){ return { err } }
  componentDidCatch(err){ console.error("Sessione: errore isolato", err) }
  render(){
    if(!this.state.err) return this.props.children
    return (
      <div style={{padding:16,color:"#ef6a52",fontFamily:"monospace",fontSize:14}}>
        <div style={{fontWeight:700,marginBottom:8}}>Errore nella Modalità Sessione</div>
        <div style={{marginBottom:12}}>Il calcolatore balistico non è coinvolto. {String(this.state.err?.message||this.state.err)}</div>
        <button style={{minHeight:56,padding:"0 18px",fontSize:16}} onClick={()=>this.setState({err:null})}>RIPROVA</button>
      </div>
    )
  }
}
