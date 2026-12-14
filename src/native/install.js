import { Capacitor } from "@capacitor/core"

// Nel browser non fa nulla; nell'app iOS/Android sostituisce le API web mancanti con quelle native
export async function installNative(){
  if(!Capacitor.isNativePlatform())return
  const [{ Preferences }, { BleClient }, { SpeechRecognition }, { Geolocation },
         storage, ble, speech, geo] = await Promise.all([
    import("@capacitor/preferences"), import("@capacitor-community/bluetooth-le"),
    import("@capgo/capacitor-speech-recognition"), import("@capacitor/geolocation"),
    import("./storage.js"), import("./ble.js"), import("./speech.js"), import("./geo.js"),
  ])
  await storage.persistStorage(Preferences, window.localStorage, Storage.prototype)
  Object.defineProperty(navigator, "bluetooth", { value: ble.createBluetooth(BleClient), configurable: true })
  Object.defineProperty(navigator, "geolocation", { value: geo.createGeolocation(Geolocation), configurable: true })
  window.SpeechRecognition = speech.createSpeechRecognition(SpeechRecognition)
  // La WebView di Android non ha la sintesi vocale: la sostituisce il plugin nativo
  if(Capacitor.getPlatform()==="android"){
    const [{ TextToSpeech }, tts] = await Promise.all([import("@capacitor-community/text-to-speech"), import("./tts.js")])
    const { synth, Utterance } = tts.createSpeechSynthesis(TextToSpeech)
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true })
    window.SpeechSynthesisUtterance = Utterance
  }
  // font inclusi nell'app: funzionano anche senza rete
  await Promise.all([
    import("@fontsource/saira-stencil-one/400.css"), import("@fontsource/share-tech-mono/400.css"),
    import("@fontsource/barlow-condensed/500.css"), import("@fontsource/barlow-condensed/600.css"),
    import("@fontsource/barlow-condensed/700.css"),
  ])
}
