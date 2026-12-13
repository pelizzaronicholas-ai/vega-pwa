import test from "node:test"
import assert from "node:assert/strict"
import { createBluetooth, fullUuid } from "./ble.js"
import { createSpeechRecognition } from "./speech.js"
import { persistStorage } from "./storage.js"

test("fullUuid expands 16-bit ids",()=>{
  assert.equal(fullUuid(0x180d),"0000180d-0000-1000-8000-00805f9b34fb")
  assert.equal(fullUuid("2A39"),"00002a39-0000-1000-8000-00805f9b34fb")
})

test("bluetooth shim: connect, notify, write, disconnect",async()=>{
  const written=[]; let notify, lost
  const client={
    initialize:async()=>{}, requestDevice:async()=>({deviceId:"d1",name:"VEGA-VISOR"}),
    connect:async(_id,cb)=>{lost=cb}, disconnect:async()=>{},
    getServices:async()=>[{uuid:fullUuid("180d"),characteristics:[{uuid:fullUuid("2a39"),properties:{write:true}}]}],
    startNotifications:async(_d,_s,_c,cb)=>{notify=cb}, write:async(...a)=>written.push(a), writeWithoutResponse:async()=>{},
  }
  const dev=await createBluetooth(client).requestDevice({filters:[{services:[0x180d]}]})
  let dropped=false; dev.addEventListener("gattserverdisconnected",()=>{dropped=true})
  const ch=await (await (await dev.gatt.connect()).getPrimaryService(0x180d)).getCharacteristic(0x2a39)
  let got; ch.addEventListener("characteristicvaluechanged",e=>{got=e.target.value})
  await ch.startNotifications(); notify("x")
  await ch.writeValue(new Uint8Array([1,2]))
  lost()
  assert.equal(got,"x"); assert.equal(written[0][3].byteLength,2); assert.equal(dropped,true)
})

test("speech shim emits interim, then final after silence",async()=>{
  const on={}; let stopped=0
  const plugin={
    requestPermissions:async()=>({speechRecognition:"granted"}),
    addListener:async(n,f)=>{on[n]=f;return{remove(){}}},
    isOnDeviceRecognitionAvailable:async()=>({available:true}),
    start:async()=>{}, stop:async()=>{stopped++; on.listeningState({status:"stopped"})},
  }
  const R=createSpeechRecognition(plugin), rec=new R(), seen=[]
  await new Promise(done=>{
    rec.onresult=e=>seen.push([e.results[0][0].transcript,e.results[0].isFinal])
    rec.onstart=()=>on.partialResults({matches:["Vega distanza 100"]})
    rec.onend=done
    rec.start()
  })
  assert.deepEqual(seen,[["Vega distanza 100",false],["Vega distanza 100",true]])
  assert.equal(stopped,1)
})

test("storage is restored and mirrored",async()=>{
  const native=new Map([["vega_a","1"]])
  const prefs={keys:async()=>({keys:[...native.keys()]}),get:async({key})=>({value:native.get(key)}),
    set:async({key,value})=>native.set(key,value),remove:async({key})=>native.delete(key)}
  class Store{ m=new Map(); setItem(k,v){this.m.set(k,v)} removeItem(k){this.m.delete(k)} }
  const store=new Store()
  await persistStorage(prefs,store,Store.prototype)
  store.setItem("vega_b","2"); store.setItem("other","3"); store.removeItem("vega_a")
  assert.deepEqual([...native],[["vega_b","2"]])
})

test("speech shim: restarting right after stop does not end the new session",async()=>{
  const listeners=new Set(); const calls=[]
  const fire=()=>[...listeners].filter(l=>l.n==="listeningState").forEach(l=>l.f({status:"stopped"}))
  const plugin={
    requestPermissions:async()=>({speechRecognition:"granted"}),
    addListener:async(n,f)=>{const l={n,f};listeners.add(l);return{remove:()=>listeners.delete(l)}},
    isOnDeviceRecognitionAvailable:async()=>({available:false}),
    start:async()=>{calls.push("start")},
    stop:async()=>{await new Promise(r=>setTimeout(r,20)); calls.push("stop"); fire()},
  }
  const R=createSpeechRecognition(plugin)
  const a=new R(); await new Promise(r=>{a.onstart=r; a.start()})
  a.stop()
  const b=new R(); let ended=false; b.onend=()=>{ended=true}
  await new Promise(r=>{b.onstart=r; b.start()})
  assert.deepEqual(calls,["start","stop","start"]); assert.equal(ended,false)
  b.stop(); assert.equal(ended,true)
})
