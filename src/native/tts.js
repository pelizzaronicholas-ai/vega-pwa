// Sottoinsieme di window.speechSynthesis usato da VEGA, sopra @capacitor-community/text-to-speech
export function createSpeechSynthesis(plugin){
  const listeners = new Set()
  const active = new Set()      // frasi in riproduzione o in coda
  let voices = []

  plugin.getSupportedVoices().then(r=>{
    // l'indice serve al plugin per scegliere la voce: va preso prima del filtro
    voices = (r.voices ?? []).map((v,index)=>({ ...v, index }))
    listeners.forEach(fn=>fn())
  }, ()=>{})

  class Utterance {
    lang = "it-IT"; rate = 1; pitch = 1; volume = 1; voice = null
    onstart = null; onend = null; onerror = null
    constructor(text){ this.text = text }
  }

  // ogni frase chiude una volta sola, anche se cancel() arriva prima della risposta del plugin
  const done = u => { if(active.delete(u)) u.onend?.() }

  const synth = {
    paused: false,
    get speaking(){ return active.size > 0 },
    getVoices: () => voices,
    addEventListener: (_type, fn) => listeners.add(fn),
    removeEventListener: (_type, fn) => listeners.delete(fn),
    resume(){},
    speak(u){
      const queueStrategy = active.size ? 1 : 0     // 1 = accoda, come nel browser
      active.add(u)
      u.onstart?.()
      const options = { text:u.text, lang:u.lang, rate:u.rate, pitch:u.pitch, volume:u.volume, queueStrategy }
      if(u.voice) options.voice = u.voice.index
      plugin.speak(options).then(()=>done(u), e=>{ u.onerror?.(e); done(u) })
    },
    cancel(){
      plugin.stop().catch(()=>{})
      for(const u of [...active]) done(u)
    },
  }
  return { synth, Utterance }
}
