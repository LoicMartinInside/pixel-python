import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { assembler, COMPOSANTS } from '../scripts/licences.mjs'

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')

test('les licences sont réunies, avec la source de Pyodide', () => {
  const texte = assembler()
  for (const [nom] of COMPOSANTS) assert.ok(texte.includes(`\n${nom}\nLicence :`), nom)
  for (const t of ['Mozilla Public License Version 2.0', 'SIL OPEN FONT LICENSE', 'PYTHON SOFTWARE FOUNDATION LICENSE', 'github.com/pyodide/pyodide/tree/314.0.8'])
    assert.ok(texte.toUpperCase().includes(t.toUpperCase()), t)
})
test('chaque texte du dossier licences/ est utilisé', () => {
  const cites = COMPOSANTS.flatMap((c) => c[3])
  for (const f of readdirSync(new URL('../licences', import.meta.url))) assert.ok(cites.includes('licences/' + f), f)
})
test('chaque paquet npm importé par l’application a sa licence', () => {
  const cites = COMPOSANTS.flatMap((c) => c[3]).join('\n')
  const sources = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => lire('src/' + f)).join('\n')
  const paquets = new Set([...sources.matchAll(/^import (?:[^'\n]* from )?'((?:@[^/']+\/)?[^./'][^/']*)/gm)].map((m) => m[1]))
  for (const d of Object.keys(JSON.parse(lire('node_modules/monaco-editor/package.json')).dependencies)) paquets.add(d)
  assert.ok(paquets.size >= 7, [...paquets].join())
  for (const p of paquets) assert.ok(cites.includes(`node_modules/${p}/`), p)
})
