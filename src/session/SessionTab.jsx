import SessionBoundary from "./SessionBoundary.jsx"
import SessionProbe from "./SessionProbe.jsx"

// Unico punto di ingresso della Modalità Sessione (caricato in modo dinamico da App.jsx solo se il flag è acceso)
export default function SessionTab(){
  return <SessionBoundary><SessionProbe/></SessionBoundary>
}
