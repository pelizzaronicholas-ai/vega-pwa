import { test } from 'node:test'
import assert from 'node:assert/strict'
import { t, setLang, getLang, speechLocale } from './i18n.js'
import { EN } from './i18n.en.js'

test('italiano: la chiave è il testo, i segnaposto si sostituiscono', () => {
  setLang('it')
  assert.equal(t('PARTI'),'PARTI')
  assert.equal(t('A {0} metri: alzo {1}',100,'1.8'),'A 100 metri: alzo 1.8')
  assert.equal(speechLocale(),'it-IT')
})
test('inglese: traduce, sostituisce, e senza voce torna all\'italiano', () => {
  setLang('en')
  assert.equal(getLang(),'en'); assert.equal(speechLocale(),'en-US')
  assert.equal(t('PROFILI'),'PROFILES')
  assert.equal(t('{0} metri',75),'75 meters')
  assert.equal(t('frase mai tradotta'),'frase mai tradotta')
  setLang('it')
})
test('ogni voce EN ha gli stessi segnaposto della chiave italiana', () => {
  const ph=s=>(s.match(/\{\d+\}/g)||[]).sort().join()
  for(const [k,v] of Object.entries(EN)) assert.equal(ph(v),ph(k),k)
})
test('lingua non valida -> italiano', () => { setLang('fr'); assert.equal(getLang(),'it') })
