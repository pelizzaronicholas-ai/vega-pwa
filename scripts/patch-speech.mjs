// Il plugin vocale apre la sessione audio senza Bluetooth: con le cuffie collegate
// iOS manda l'audio sull'altoparlante. Abilita HFP (audio + microfono delle cuffie)
// e usa la modalità .default al posto di .measurement.
import { readFileSync, writeFileSync, existsSync } from "node:fs"

const file = new URL("../node_modules/@capgo/capacitor-speech-recognition/ios/Sources/SpeechRecognitionPlugin/SpeechRecognitionPlugin.swift", import.meta.url)
const block = /(private func configureAudioSession\(\) throws \{[\s\S]*?options: )\[[^\]]*\](\)\s*\n\s*try session\.setMode\()\.\w+(\))/
const options = "[.defaultToSpeaker, .allowBluetoothHFP, .allowBluetoothA2DP, .duckOthers]"

if (existsSync(file)) {
  const src = readFileSync(file, "utf8")
  if (!block.test(src)) throw new Error("patch-speech: configureAudioSession non trovata, controllare la versione del plugin")
  const out = src.replace(block, `$1${options}$2.default$3`)
  if (out !== src) {
    writeFileSync(file, out)
    console.log("patch-speech: cuffie Bluetooth (audio e microfono) abilitate")
  }
}
