import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'
import { Carnet, IDEES, motsDe } from '../src/carnet.js'
import { AIDE } from '../src/mots.js'

const essai = (code, issue = 'marche', plus = {}) => ({ id: 'm/1', code, depart: 'x = 1\n', issue, libre: false, ...plus })

test('les mots sont repérés hors des textes et des commentaires', () => {
  assert.deepEqual([...motsDe('print("for") # while\nif x: été = len(l)')], ['print', 'if', 'len'])
})
test('une idée ne compte qu’une fois, et le code de départ ne compte pas', () => {
  const c = new Carnet()
  c.noter(essai('x = 1'))
  assert.equal(c.jour.idees, 0)
  assert.deepEqual(c.total.tentees, {})
  c.noter(essai('print(1)'))
  c.noter(essai('print(1)'))
  c.noter(essai('print(2)'))
  assert.equal(c.jour.idees, 2)
  assert.deepEqual(c.total.tentees, { 'm/1': true })
  assert.deepEqual(c.jour.nouveaux, ['print'])
})
test('un rebond suit une surprise, sur le même programme', () => {
  const c = new Carnet()
  c.noter(essai('a', 'surprise'))
  c.noter(essai('b', 'marche', { id: 'm/2' }))
  assert.equal(c.jour.rebonds, 0)
  c.noter(essai('b'))
  c.noter(essai('c'))
  assert.deepEqual([c.jour.surprises, c.jour.rebonds], [1, 1])
  assert.equal(c.pouvoir().nom, 'la persévérance')
})
test('les mots fournis par la mission ou venant d’un programme en erreur ne sont pas collectés', () => {
  const c = new Carnet()
  c.noter(essai('for i in range(3):\n    prin(i)', 'surprise'))
  c.noter(essai('print(len("a"))', 'marche', { depart: 'print()' }))
  assert.deepEqual(c.jour.nouveaux, ['len'])
})
test('le total survit à une sauvegarde, la journée repart de zéro', () => {
  const a = new Carnet()
  a.noter(essai('print(1)'))
  const b = new Carnet(JSON.parse(JSON.stringify(a.total)))
  assert.deepEqual([b.total.idees, b.jour.idees], [1, 0])
  assert.equal(new Carnet({ idees: 4 }).total.rebonds, 0)
})
test('l’idée proposée est faisable, et change à chaque demande', () => {
  const c = new Carnet()
  c.proposer()
  assert.equal(c.total.idee, IDEES[0].question)
  AIDE.forEach(([m]) => { c.total.mots[m] = true })
  let avant = c.total.idee
  for (let i = 0; i < 60; i++) {
    c.proposer()
    assert.notEqual(c.total.idee, avant)
    avant = c.total.idee
  }
})
test('chaque idée demande des mots connus, et son exemple fonctionne', async () => {
  const py = await loadPyodide()
  for (const f of ['turtle.py', 'pixel.py', 'moteur.py'])
    py.FS.writeFile('/home/pyodide/' + f, readFileSync(new URL('../src/python/' + f, import.meta.url)))
  const moteur = py.pyimport('moteur')
  const mots = new Set(AIDE.map(([m]) => m))
  for (const { mots: requis, question, exemple } of IDEES) {
    assert.ok(requis.every((m) => mots.has(m)), question)
    const v = JSON.parse(moteur.verifier(exemple, 'essai(reponses=["a"] * 5, touches=["a", "b"])'))
    assert.ok(v.ok, question + JSON.stringify(v))
  }
})
