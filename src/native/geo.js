// navigator.geolocation sopra il plugin nativo (richiesta di permesso col nome dell'app)
export function createGeolocation(plugin){
  return {
    getCurrentPosition(ok, fail, options={}){
      plugin.getCurrentPosition({ enableHighAccuracy:false, timeout:options.timeout??10000, maximumAge:options.maximumAge??0 })
        .then(ok, e=>fail?.({ code: /denied|permission/i.test(e.message)?1:2, message:e.message }))
    },
  }
}
