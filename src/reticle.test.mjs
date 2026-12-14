import test from "node:test"
import assert from "node:assert/strict"
import { setTarget, holdPoint, traceStats, applyImu } from "./reticle.js"

test("targets take the first free letter and can be overwritten",()=>{
  let r=setTarget([],75); r=setTarget(r.list,120); r=setTarget(r.list,90,"A")
  assert.deepEqual(r.list,[{id:"A",dist:90},{id:"B",dist:120}])
  assert.equal(setTarget(r.list,5).id,null)
})
test("hold mark is below for elevation and opposite to the wind correction",()=>{
  assert.deepEqual(holdPoint(2,0.5),{x:-0.5,y:2})
})
test("trace stats and visor samples",()=>{
  let s={samples:[],shots:[]}
  s=applyImu(s,{t:"imu",s:[[0,100,0,5],[100,-100,0,5],[200,0,0,0]]})
  s=applyImu(s,{t:"imu",shot:200})
  assert.deepEqual([s.samples[0][1],s.samples[0][3],s.shots[0]],[1,0.5,200])
  const st=traceStats(s.samples,200)
  assert.ok(Math.abs(st.wobble-Math.sqrt(2/3))<1e-9)
  assert.deepEqual([st.atShot,st.seconds],[1,0.2])
  assert.equal(traceStats([]).wobble,null)
})
