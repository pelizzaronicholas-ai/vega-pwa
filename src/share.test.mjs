import test from "node:test"
import assert from "node:assert/strict"
import { buildRecord, flushQueue, buildProfile, addProfiles, setConsent, syncShare, loadShare, saveShare } from "./share.js"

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

const mem=()=>{const m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=String(v)}}}
test("profile record has gear but no name or notes",()=>{
  const r=buildProfile({id:7,name:"Mario",notes:"x",rifleName:"CZ 457",barrelLengthIn:20,scopeName:"o",ammoKey:"a",mvMs:320},"u")
  assert.deepEqual([r.type,r.rifle,r.barrelIn,r.profileId],["profile","CZ 457",20,"7"])
  assert.ok(!JSON.stringify(r).includes("Mario")&&!("notes" in r))
})
test("profiles need consent, replace the queued copy and survive a concurrent save",async()=>{
  const off={consent:false,queue:[],sent:0}
  assert.equal(addProfiles(off,[{id:1}]),off)
  let d=addProfiles(setConsent(off,true),[{id:1,mvMs:300}])
  d=addProfiles(d,[{id:1,mvMs:310}])
  assert.deepEqual([d.queue.length,d.queue[0].mv],[1,310])
  const store=mem(); saveShare(store,d)
  const r=await syncShare(store,"u",async()=>{
    saveShare(store,addProfiles(loadShare(store),[{id:2}]))
    return{ok:true,json:async()=>({ok:true})}
  })
  assert.deepEqual([r.queue.length,r.queue[0].profileId,r.sent],[1,"2",1])
})

test("truing points are sent with the profile; revoking empties the queue",()=>{
  const p={id:3,ammoKey:"a",truingPoints:[{dist:100,measuredMrad:1.8,date:"2026-12-01"},{dist:150,measuredMrad:null}]}
  let d=addProfiles(setConsent({consent:false,queue:[],sent:0},true),[p],()=>({tempC:5}))
  d=addProfiles(d,[p],()=>({tempC:5}))
  assert.deepEqual(d.queue.map(r=>r.type??r.dist),["profile",100])
  assert.deepEqual([d.queue[1].tempC,d.queue[1].date],[5,"2026-12-01"])
  assert.equal(setConsent(d,false).queue.length,0)
})
