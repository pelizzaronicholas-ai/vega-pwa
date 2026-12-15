// Doppia lingua IT/EN. La chiave è il testo italiano: se manca la traduzione inglese si vede l'italiano.
// "{0}", "{1}" = valori passati dopo la chiave: t("Stage {0} completato", n)
import { EN } from "./i18n.en.js"

export const KEY_LANG_SETTINGS = "vega_settings_v1"
let LANG = "it"

export function detectLang(){
  try{ const l=JSON.parse(localStorage.getItem(KEY_LANG_SETTINGS)||"{}").lang; if(l==="it"||l==="en") return l }catch{/* impostazioni illeggibili */}
  const n=(typeof navigator!=="undefined"&&navigator.language)||"it"
  return /^it/i.test(n) ? "it" : "en"
}
export const getLang=()=>LANG
export function setLang(l){
  LANG = l==="en" ? "en" : "it"
  if(typeof document!=="undefined") document.documentElement.lang=LANG
}
export const speechLocale=()=>LANG==="en" ? "en-US" : "it-IT"

export function t(key,...args){
  const s=LANG==="en" ? (EN[key]??key) : key
  return args.length ? s.replace(/\{(\d+)\}/g,(m,i)=>String(args[+i]??"")) : s
}
