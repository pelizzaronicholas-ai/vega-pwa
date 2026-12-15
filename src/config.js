// Da compilare prima di distribuire l'app
export const DATA_URL = ""        // URL della web app Google (vedi raccolta-dati/LEGGIMI.md)
export const CONTACT_EMAIL = ""   // email per privacy e richieste di cancellazione

// Modalità Sessione (in sviluppo). Spenta di default: nessun codice della sessione viene caricato.
// Si accende solo con build dedicata (VITE_FEATURE_SESSION=1) oppure aprendo la pagina con ?session=1
const _q = typeof location!=="undefined" ? new URLSearchParams(location.search).get("session") : null
export const FEATURES = {
  session: import.meta.env.VITE_FEATURE_SESSION==="1" || _q==="1",
}
