import test from "node:test"
import assert from "node:assert/strict"
import { createSpeechSynthesis } from "./tts.js"

const fake = () => {
  const calls = [], pending = []
  return { calls, pending,
    getSupportedVoices: async()=>({ voices:[{ voiceURI:"a", name:"A", lang:"en-US" }, { voiceURI:"b", name:"B", lang:"it-IT" }] }),
    speak(o){ calls.push(o); return new Promise(r=>pending.push(r)) },
    stop: async()=>{} }
}
const tick = () => new Promise(r=>setImmediate(r))

test("voce scelta, coda e fine frase", async()=>{
  const p = fake(), { synth, Utterance } = createSpeechSynthesis(p); await tick()
  let ends = 0
  const a = new Utterance("uno"); a.voice = synth.getVoices()[1]; a.onend = ()=>ends++
  const b = new Utterance("due"); b.onend = ()=>ends++
  synth.speak(a); synth.speak(b)
  assert.equal(p.calls[0].voice, 1)
  assert.deepEqual(p.calls.map(c=>c.queueStrategy), [0, 1])
  p.pending[0](); await tick()
  assert.equal(ends, 1); assert.equal(synth.speaking, true)
  synth.cancel(); assert.equal(ends, 2); assert.equal(synth.speaking, false)
  p.pending[1](); await tick()
  assert.equal(ends, 2)
})
