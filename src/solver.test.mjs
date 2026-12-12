import { test } from 'node:test'
import assert from 'node:assert/strict'
import { physSolve, rifleOf, interpMv } from './solver.js'

// Profilo AB "RWS R50" e card di riferimento
const prof = { bcModel:'CUSTOM', bcValue:0.148, mvMs:342, bulletWeightGr:40, bulletDiaMm:0.565,
  bulletLengthMm:0.89, twistCm:40.64, twistDir:'R' }
const solve = (d, wx={}, p=prof) =>
  physSolve(d, '.22LR RWS R50', 6.5, 50, { temp:30, wind:0, ...wx }, 1, 'G7', rifleOf(p))

test('card di riferimento entro 0.05 mrad', () => {
  for (const [d, ref] of [[100,1.83],[150,4.34],[200,7.22],[250,10.43]])
    assert.ok(Math.abs(solve(d).dropMrad - ref) <= 0.05, `${d}m: ${solve(d).dropMrad} vs ${ref}`)
})
test('allo zero il drop è nullo', () => assert.ok(Math.abs(solve(50).dropMrad) < 0.005))
test('vento da destra: correggere a destra; da sinistra: a sinistra', () => {
  assert.ok(solve(100, { wind:4, windAngle:90 }).windMrad > 0.5)
  assert.ok(solve(100, { wind:4, windAngle:270 }).windMrad < -0.5)
})
test('vento frontale aumenta il drop, da dietro lo riduce', () => {
  const calm = solve(250).dropMrad
  assert.ok(solve(250, { wind:5, windAngle:0 }).dropMrad > calm)
  assert.ok(solve(250, { wind:5, windAngle:180 }).dropMrad < calm)
})
test('spin drift destrorso: correzione a sinistra', () => assert.ok(solve(200).windMrad < 0))
test('aerodynamic jump verticale: vento da destra, meno alzo', () =>
  assert.ok(solve(100, { wind:4, windAngle:90 }).dropMrad < solve(100, { wind:4, windAngle:270 }).dropMrad))
test('MV: manuale > tabella > profilo', () => {
  const p = { ...prof, useMvTempTable:true, mvTempTable:[{temp:20,mv:330},{temp:30,mv:340}] }
  assert.equal(solve(100, { temp:25 }, p).mvUsed, 335)
  assert.equal(solve(100, { temp:40 }, p).mvUsed, 340)
  assert.equal(solve(100, { temp:25, mv:350 }, p).mvUsed, 350)
  assert.equal(solve(100, {}, { ...p, useMvTempTable:false }).mvUsed, 342)
  assert.equal(interpMv([{temp:20,mv:330}], 20), null)
})
