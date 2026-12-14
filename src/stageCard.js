// Range card personalizzata: una schermata per stage, pronta per il visore
import { visorValue } from './visorDevice.js'

export const CARD_PAGES = 12   // pagine che il visore tiene in memoria
export const CARD_ROWS = 10    // bersagli per pagina

// "75 100, 125" -> [75,100,125] (solo distanze valide)
export const parseDistances = text => String(text).split(/[^0-9]+/).map(Number).filter(d => d >= 10 && d <= 2000)

// stages: stage da mostrare; solve(dist) -> soluzione del solver o null
// il font del visore e' solo ASCII
const ascii = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2013\u2014]/g, '-').replace(/[^ -~]/g, '')

export function buildCard(stages, solve, unit){
  const pages = []
  for(const s of stages){
    const rows = s.targets.map((t, i) => {
      const r = solve(t.dist)
      const ok = r?.dropMoa != null
      return [String(t.berLabel || t.id || i + 1).slice(0, 3), t.dist,
        ok ? visorValue(r.dropMoa, unit) : null, ok ? visorValue(r.windMoa, unit) : null]
    })
    const n = Math.ceil(rows.length / CARD_ROWS)
    for(let p = 0; p < n; p++)
      pages.push({ n: ascii(s.name).slice(0, 18) + (n > 1 ? ` ${p + 1}/${n}` : ''), r: rows.slice(p * CARD_ROWS, (p + 1) * CARD_ROWS) })
  }
  return { t: 'scard', u: unit, pages: pages.slice(0, CARD_PAGES) }
}

// Stage già salvato con gli stessi dati: evita la copia con SALVA seguito da CARICA STAGE.
// Senza nome digitato il nome automatico cambia a ogni pressione, quindi non si confronta.
const key = st => JSON.stringify([st.par, st.targets.map(t => [t.dist, t.shots, t.pos])])
export function findSameStage(stages, st, typedName){
  return stages.find(x => x.id > 5 && (!typedName || x.name === typedName) && key(x) === key(st)) ?? null
}
