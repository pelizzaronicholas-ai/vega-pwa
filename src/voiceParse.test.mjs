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

// ── Inglese (stessi comandi, lingua diversa) ──
test('EN: numeri a parole', () => {
  for(const [s,d] of [['distance one hundred fifty',150],['distance one fifty',150],['distance two hundred and twenty five',225],
    ['distance one fifteen',115],['distance two hundred',200],['150 meters',150],['one fifty meters',150]])
    assert.deepEqual(parseValue(s),{type:'dist',value:d},s)
})
test('EN: vento, temperatura, quota, zero', () => {
  assert.deepEqual(parseValue('wind 3 from the left'),{type:'wind',value:3,angle:270})
  assert.deepEqual(parseValue('wind three point five from the right'),{type:'wind',value:3.5,angle:90})
  assert.deepEqual(parseValue('wind 4 headwind'),{type:'wind',value:4,angle:0})
  assert.deepEqual(parseValue('wind 2 from behind'),{type:'wind',value:2,angle:180})
  assert.deepEqual(parseValue('wind zero point four from the right'),{type:'wind',value:0.4,angle:90})
  assert.deepEqual(parseValue('temperature minus five'),{type:'temp',value:-5})
  assert.deepEqual(parseValue('temperature 15'),{type:'temp',value:15})
  assert.deepEqual(parseValue('altitude 300'),{type:'alt',value:300})
  assert.deepEqual(parseValue('zero at 50'),{type:'zero',value:50})
  assert.deepEqual(parseValue('zero fifty'),{type:'zero',value:50})
})
test('EN: comandi brevi', () => {
  for(const [s,ty] of [['go','go'],['start','go'],['stop','stop'],['stop the timer','stop'],['dope','solution'],['firing data','solution'],
    ['elevation and windage','solution'],['shot','shot'],['fire','shot'],['repeat','repeat'],['say again','repeat'],['clear targets','clearTargets']])
    assert.equal(quickCommand(s)?.type,ty,s)
  assert.deepEqual(quickCommand('target 75'),{type:'target',letter:null,value:75})
  assert.deepEqual(quickCommand('target b 120'),{type:'target',letter:'B',value:120})
  assert.deepEqual(quickCommand('target see'),{type:'target',letter:'C',value:null})
  assert.deepEqual(quickCommand('stage 3'),{type:'stage',n:3})
  assert.deepEqual(quickCommand('distance one twenty'),{type:'dist',value:120})
  assert.equal(quickCommand('next'),null)   // "next" lo gestisce App (salta bersaglio)
})
test('EN: durata del timer', () => {
  for(const [s,v] of [['90 seconds',90],['2 minutes',120],['1 minute and 30',90],['1 minute 30 seconds',90],['a minute and a half',90],
    ['1 and a half minutes',90],['one minute thirty',90],['for 60 seconds',60]])
    assert.equal(parseDuration(s),v,s)
  assert.deepEqual(quickCommand('timer ninety'),{type:'timer',secs:90})
  assert.deepEqual(quickCommand('timer two minutes'),{type:'timer',secs:120})
  assert.equal(quickCommand('timer').secs,null)
})
test('EN: i comandi italiani continuano a funzionare', () => {
  assert.equal(quickCommand('via').type,'go')
  assert.deepEqual(parseValue('vento 3 da sinistra'),{type:'wind',value:3,angle:270})
  assert.equal(parseDuration('un minuto e mezzo'),90)
})
