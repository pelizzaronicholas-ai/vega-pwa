import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lineReader, latestQueue } from './visorDevice.js'
import { visorValue } from './visorDevice.js'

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
