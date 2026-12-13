// Meteo locale da Open-Meteo (gratuito, senza chiave): dati del modello per la posizione GPS
export function weatherUrl(lat, lon){
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,relative_humidity_2m,surface_pressure`
}
// Converte la risposta nei campi wx del solver; null se manca la temperatura
export function parseWeather(json){
  const c=json?.current
  if(!Number.isFinite(c?.temperature_2m))return null
  const out={temp:Math.round(c.temperature_2m*10)/10}
  if(Number.isFinite(c.relative_humidity_2m))out.humidity=Math.round(c.relative_humidity_2m)
  if(Number.isFinite(c.surface_pressure))out.pressureHpa=Math.round(c.surface_pressure)
  if(Number.isFinite(json.elevation))out.alt=Math.round(json.elevation)
  return out
}
