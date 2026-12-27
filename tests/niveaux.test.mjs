import test from 'node:test'
import assert from 'node:assert/strict'
import { niveaux } from '../src/lecons/index.js'
import { manque, nombreOuverts, ouvert } from '../src/niveaux.js'

const lecon = (id) => ({ id, missions: [{}, {}, {}] })
const faux = [{ lecons: [lecon('a')] }, { requis: 2, lecons: [lecon('b')] }, { requis: 1, lecons: [lecon('c')] }]
const avec = (...ids) => (id) => ids.includes(id)

test('seul le premier niveau est ouvert au début', () => {
  assert.equal(nombreOuverts(faux, avec()), 1)
  assert.equal(manque(faux, 1, avec('a/1')), 1)
})
test('un niveau s’ouvre dès que le compte est atteint', () => {
  assert.equal(ouvert(faux, 1, avec('a/1', 'a/3')), true)
  assert.equal(ouvert(faux, 2, avec('a/1', 'a/3')), false)
  assert.equal(nombreOuverts(faux, avec('a/1', 'a/3', 'b/2')), 3)
})
test('on ne peut pas sauter un niveau', () => assert.equal(ouvert(faux, 2, avec('b/1')), false))
test('les seuils réels sont atteignables', () => {
  for (let n = 1; n < niveaux.length; n++)
    if (niveaux[n - 1].lecons.length) assert.ok(niveaux[n].requis <= niveaux[n - 1].lecons.length * 3)
})
