import test from 'node:test'
import assert from 'node:assert/strict'
import { buildCard, findSameStage, parseDistances, CARD_PAGES } from './stageCard.js'

const solve = d => ({ dropMoa: d / 10, windMoa: 0 })
const stage = (name, n) => ({ name, targets: Array.from({ length: n }, (_, i) => ({ id: i + 1, dist: 50 + i * 5 })) })

test('distanze scritte in modo libero', () => {
  assert.deepEqual(parseDistances('75 100, 125-150 m 5'), [75, 100, 125, 150])
})

test('una pagina per stage, gli stage lunghi si spezzano', () => {
  const card = buildCard([stage('Uno', 5), stage('Due', 14)], solve, 'MOA')
  assert.deepEqual(card.pages.map(p => [p.n, p.r.length]), [['Uno', 5], ['Due 1/2', 10], ['Due 2/2', 4]])
  assert.deepEqual(card.pages[0].r[0], ['1', 50, 5, 0])
})

test('limite di pagine e soluzione mancante', () => {
  const card = buildCard(Array.from({ length: 20 }, () => stage('S', 1)), () => null, 'MOA')
  assert.equal(card.pages.length, CARD_PAGES)
  assert.deepEqual(card.pages[0].r[0], ['1', 50, null, null])
})

test('nome senza caratteri che il visore non sa disegnare', () => {
  assert.equal(buildCard([stage('Stage 1 — Città', 1)], solve, 'MOA').pages[0].n, 'Stage 1 - Citta')
})

test('findSameStage: niente doppioni, con o senza nome', () => {
  const st = { id: 100, name: 'Stage 1', par: 90, targets: [{ id: 1, dist: 100, shots: 1, pos: 'Prono' }] }
  const again = { ...st, id: 101, name: 'Stage 2' }
  assert.equal(findSameStage([st], again, ''), st)
  assert.equal(findSameStage([st], again, 'Altro'), null)
  assert.equal(findSameStage([st], { ...again, par: 60 }, ''), null)
  assert.equal(findSameStage([{ ...st, id: 1 }], again, ''), null)
})
