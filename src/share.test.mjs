import test from "node:test"
import assert from "node:assert/strict"
import { buildRecord, flushQueue } from "./share.js"

const base={uid:"u",ammo:"a",bcModel:"G7",dist:100,measuredMrad:1.83,altM:37}
test("record is validated and coarsened",()=>{
  assert.equal(buildRecord(base).altM,50)
  assert.equal(buildRecord({...base,dist:5}),null)
  assert.equal(buildRecord({...base,measuredMrad:""}),null)
})
test("queue is kept without consent and on failure",async()=>{
  const q={consent:false,queue:[1],sent:0}
  assert.equal(await flushQueue(q,"u",async()=>{throw 1}),q)
  const r=await flushQueue({...q,consent:true},"u",async()=>{throw 1})
  assert.equal(r.queue.length,1)
  const ok=await flushQueue({...q,consent:true},"u",async()=>({ok:true,json:async()=>({ok:true})}))
  assert.deepEqual([ok.queue.length,ok.sent],[0,1])
})
