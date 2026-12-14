import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseValue, afterWake, quickCommand, parseDuration } from './voiceParse.js'

test('distanza, in tanti modi', () => {
  for(const [s,d] of [['distanza 200',200],['Distanza 200 metri',200],['200 metri',200],['200m',200],['200',200],
    ['a 150 metri',150],['metti 175',175],['distanza duecento',200],['distanza centocinquanta',150],
    ['duecento cinquanta metri',250],['centottanta metri',180],['distanza di… 90 metri',90],['alzo a 120 metri',120]])
    assert.deepEqual(parseValue(s),{type:'dist',value:d},s)
})
test('gli altri valori non diventano distanza', () => {
  assert.deepEqual(parseValue('zero 100 metri'),{type:'zero',value:100})
  assert.deepEqual(parseValue('vento 3 metri da sinistra'),{type:'wind',value:3,angle:270})
  assert.deepEqual(parseValue('vento 3,5 da destra'),{type:'wind',value:3.5,angle:90})
  assert.deepEqual(parseValue('quota 250 metri'),{type:'alt',value:250})
  assert.deepEqual(parseValue('temperatura meno 5'),{type:'temp',value:-5})
  for(const s of ['timer 90','timer 2 minuti','stage 12','alzo','stop']) assert.equal(parseValue(s),null,s)
})
test('wake word con comando di seguito', () => {
  assert.equal(afterWake('Vega, distanza 200'),'distanza 200')
  assert.equal(afterWake('vega'),'')
  assert.equal(afterWake('distanza 200'),null)
})

test('comandi brevi senza Vega: solo frase intera', () => {
  const ok=[['Via',{type:'go'}],['vai.',{type:'next'}],['stop',{type:'stop'}],['Alzo',{type:'solution'}],
    ['150',{type:'dist',value:150}],['centocinquanta metri',{type:'dist',value:150}],['Distanza 75',{type:'dist',value:75}],
    ['timer',{type:'timer',secs:null}],['timer 90',{type:'timer',secs:90}],['timer a novanta secondi',{type:'timer',secs:90}],
    ['timer 2 minuti',{type:'timer',secs:120}],['timer un minuto e mezzo',{type:'timer',secs:90}],['stage 3',{type:'stage',n:3}]]
  for(const [s,r] of ok) assert.deepEqual(quickCommand(s),r,s)
  for(const s of ['vai pure avanti','via Roma 12','ci vediamo tra 150 metri','il timer non va','2 millirad a destra','distanza'])
    assert.equal(quickCommand(s),null,s)
})

test('reticle targets by voice',()=>{
  assert.deepEqual(quickCommand('bersaglio settantacinque'),{type:'target',letter:null,value:75})
  assert.deepEqual(quickCommand('bersaglio bi 120 metri'),{type:'target',letter:'B',value:120})
  assert.deepEqual(quickCommand('bersaglio C'),{type:'target',letter:'C',value:null})
  assert.deepEqual(quickCommand('cancella bersagli'),{type:'clearTargets'})
})
