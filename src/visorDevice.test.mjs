import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lineReader, latestQueue } from './visorDevice.js'
import { visorValue, visorStage, visorRows } from './visorDevice.js'

test('righe spezzate e corrotte', () => {
  const got=[]; const read=lineReader(m=>got.push(m))
  read('{"t":"bt'); read('n","a":"next"}\nxx\n{"t":"st","bat":80}\n')
  assert.deepEqual(got,[{t:'btn',a:'next'},{t:'st',bat:80}])
})
test('pacchetti da 20 byte, solo ultimo valore per tipo', async () => {
  const chunks=[]; const send=latestQueue(async b=>{ assert.ok(b.length<=20); chunks.push(new TextDecoder().decode(b)) })
  const a=send({t:'sol',d:100}); send({t:'sol',d:150}); send({t:'sol',d:200}); await a
  await new Promise(r=>setImmediate(r))
  assert.deepEqual(chunks.join('').trim().split('\n').map(l=>JSON.parse(l).d), [100,200])
})

test('il visore riceve le stesse cifre mostrate dall\'app', () => {
  for(let moa=-5;moa<60;moa+=0.01){
    const m=+moa.toFixed(2)
    assert.equal(+Math.fround(visorValue(m,'MRAD')).toFixed(2) + 0, +(m/3.4377).toFixed(2) + 0)
  }
})

test('stage completo per il visore: cifre come l\'app, niente zeri senza soluzione', () => {
  const stage={par:90,targets:[{id:1,dist:100,shots:2,pos:'Prono'},{id:2,dist:999,shots:1,pos:'Barricata',berLabel:'C'}]}
  const solve=d=>d<500?{dropMoa:6.3,windMoa:-0.5,tofMs:360,velMs:295,eneJ:114,supersonic:false}:null
  const m=visorStage({stage,solve,unit:'MRAD',wx:{wind:4,windAngle:90},on:false,i:0,left:2})
  assert.deepEqual(m.tgs[0],[100,1.83,-0.15,360,295,114,0,'1','Prono',2])
  assert.deepEqual(m.tgs[1],[999,null,null,0,0,0,0,'C','Barricata',1])
  assert.equal(m.on,0)
  assert.deepEqual(visorRows([{dist:100,...solve(100)},{dist:600}],'MRAD'),[[100,1.83,-0.15,360,295,114,0]])
})
