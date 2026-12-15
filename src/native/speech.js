// Interfaccia Web Speech sopra il riconoscimento vocale di iOS.
// iOS non chiude la frase da solo: dopo SILENCE_MS senza parole nuove la consideriamo finita.
export const SILENCE_MS = 900
const HINTS = ["Vega","via","vai","stop","alzo","deriva","timer","stage","colpo","distanza","vento","go","next","dope","wind","repeat","distance","target","shot"]

export function createSpeechRecognition(plugin){
  // L'app ricrea il riconoscitore spesso: il nuovo aspetta che iOS abbia chiuso il vecchio
  let stopping = Promise.resolve()
  const stopNative = () => stopping = plugin.stop().catch(()=>{})

  return class NativeSpeechRecognition {
    continuous = true; interimResults = true; lang = "it-IT"
    onstart = null; onresult = null; onerror = null; onend = null
    #active = false; #aborted = false; #text = ""; #silence = null; #fallback = null; #handles = []

    start(){
      if(this.#active) throw new Error("already started")
      this.#active = true; this.#aborted = false; this.#text = ""
      this.#run()
    }
    stop(){
      if(!this.#active) return
      this.#aborted = true; this.#halt(); this.#finish()
    }
    abort(){ this.stop() }

    async #run(){
      try{
        await stopping
        if(this.#aborted) return
        const perm = await plugin.requestPermissions()
        if(perm.speechRecognition!=="granted") throw Object.assign(new Error("denied"), { code:"not-allowed" })
        this.#handles = [
          await plugin.addListener("partialResults", e=>this.#partial(e)),
          await plugin.addListener("listeningState", e=>{ if(e.status==="stopped"||e.state==="stopped") this.#finish() }),
          // iOS dice "no speech", Android NO_MATCH / SPEECH_TIMEOUT: silenzio, non un errore
          await plugin.addListener("error", e=>this.onerror?.({ error: /no speech/i.test(e.message)||/^(NO_MATCH|SPEECH_TIMEOUT)$/.test(e.code)?"no-speech":e.code })),
        ]
        if(this.#aborted) return this.#removeListeners()
        const local = await plugin.isOnDeviceRecognitionAvailable({ language:this.lang }).then(r=>!!r.available, ()=>false)
        await plugin.start({ language:this.lang, partialResults:true, maxResults:1, preferLegacyRecognizer:true,
          useOnDeviceRecognition:local, contextualStrings:HINTS,
          muteRecognizerBeep:true })   // Android: niente bip a ogni riavvio (iOS lo ignora)
        if(this.#aborted) return void stopNative()   // fermato mentre partiva
        this.onstart?.()
      }catch(e){
        this.onerror?.({ error: e.code ?? e.message })
        this.#finish()
      }
    }
    #partial(e){
      const text = (e.matches?.[0] ?? e.accumulatedText ?? "").trim()
      if(!text || text===this.#text || this.#aborted) return
      this.#text = text
      this.#emit(text, false)
      clearTimeout(this.#silence)
      this.#silence = setTimeout(()=>this.#halt(), SILENCE_MS)
    }
    #halt(){
      clearTimeout(this.#silence)
      if(!this.#active) return
      stopNative()
      clearTimeout(this.#fallback)
      this.#fallback = setTimeout(()=>this.#finish(), 1500)   // se iOS non conferma lo stop
    }
    #finish(){
      if(!this.#active) return
      this.#active = false
      clearTimeout(this.#silence); clearTimeout(this.#fallback)
      this.#removeListeners()
      if(this.#text && !this.#aborted) this.#emit(this.#text, true)
      this.#text = ""
      this.onend?.()
    }
    #removeListeners(){ this.#handles.forEach(h=>h.remove()); this.#handles = [] }
    #emit(transcript, isFinal){
      const result = Object.assign([{ transcript }], { isFinal })
      this.onresult?.({ resultIndex:0, results:[result] })
    }
  }
}
