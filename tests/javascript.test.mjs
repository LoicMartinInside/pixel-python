// Parcours JavaScript : solutions, codes de départ, erreurs expliquées, boucles sans fin.
import test from 'node:test'
import assert from 'node:assert/strict'
import { parse } from 'acorn'
import { lancer as lancerMoteur, ligneRecursion, montrer, verifier } from '../src/javascript/moteur.js'
import { AIDE, IDEES } from '../src/javascript/mots.js'
import { lecons } from '../src/lecons/javascript/index.js'
import { lecons as leconsPython } from '../src/lecons/index.js'
import { Carnet, motsDe } from '../src/carnet.js'
import { idMission } from '../src/niveaux.js'

for (const lecon of lecons) {
  test(`${lecon.id} : les étapes désignent des lignes du code, et l’exemple fonctionne`, () => {
    const n = lecon.code.split('\n').length
    for (const e of lecon.etapes) assert.ok(!e.ligne || e.ligne <= n)
    assert.equal(lecon.missions.length, 3)
    assert.equal(lancer(lecon.code, [lecon.id === 'js-conditions' ? 'pluie' : '10']).erreur, null)
  })
  lecon.missions.forEach((m, i) => {
    test(`${idMission(lecon, i)} : la solution réussit, le code de départ échoue avec un message`, () => {
      const v = verifier(m.solution, m.controle)
      assert.ok(v.ok, JSON.stringify(v))
      const d = verifier(m.depart, m.controle)
      assert.equal(d.ok, false)
      assert.ok(d.message)
      assert.doesNotMatch(d.message, /pas à vérifier/)
    })
  })
}
test('les identifiants ne se mélangent pas avec ceux de Python', () => {
  const python = new Set(leconsPython.map((l) => l.id))
  for (const l of lecons) assert.ok(l.id.startsWith('js-') && !python.has(l.id))
})

function lancer(code, reponses = [], tours = Infinity) {
  let ecran = '', n = 0
  const r = lancerMoteur(code, { ecrire: (t) => { ecran += t }, demander: () => reponses.shift() ?? '', interrompu: () => ++n > tours })
  return { ecran, ...r }
}
const affiche = (code, attendu, ...plus) => {
  const r = lancer(code, ...plus)
  assert.equal(r.erreur, null, JSON.stringify(r.erreur))
  assert.equal(r.ecran, attendu)
}

test('affichage, question et réponse', () => affiche('let n = prompt("Nom ? ");\nconsole.log("Salut", n, n.length);', 'Nom ? Salut Zoé 3\n', ['Zoé']))
test('les valeurs se lisent facilement', () => {
  const rond = { a: 1 }
  rond.b = rond
  for (const [v, t] of [[[1, 'a', [true]], '[1, "a", [true]]'], [{ nom: 'Zoé', vies: 3 }, '{ nom: "Zoé", vies: 3 }'], [undefined, 'undefined'], [null, 'null'], [[], '[]'], [{}, '{}'], [-0, '0'], [rond, '{ a: 1, b: [boucle] }'], [new Set([1]), '[1]']])
    assert.equal(montrer(v), t)
})
test('la surveillance des boucles ne change pas le programme', () => {
  affiche('for (let i = 0; i < 2; i++) for (const c of "ab") if (c === "a") console.log(i, c)', '0 a\n1 a\n')
  affiche('let n = 2\nwhile (n) n--\ndo n++; while (n < 3)\nconsole.log(n)', '3\n')
  affiche('dehors: for (let i = 0; i < 3; i++) { for (;;) { if (i === 1) break dehors; continue dehors } }\nconsole.log("fini")', 'fini\n')
  affiche('let n = 3;\nwhile (n > 0) { n--; let m = n; }\nfor (const k in { a: 1 }) { console.log(k) }', 'a\n')
  affiche('const f = [];\nfor (let i = 0; i < 2; i++) { f.push(() => i) }\nconsole.log(f.map((g) => g()))', '[0, 1]\n')
})
test('un programme peut réutiliser un nom connu', () => affiche('let prompt = 1;\nfunction alert() { return 2 }\nconsole.log(prompt + alert())', '3\n'))
test('un commentaire sans retour à la ligne à la fin ne gêne pas', () => affiche('console.log(1) // fin', '1\n'))
test('la ligne d’une récursion est retrouvée par le nom de la fonction', () => {
  const ligne = (code) => ligneRecursion('RangeError: Maximum call stack size exceeded\n    at f (mission.js:1:1)\n    at f (mission.js:1:1)', parse(code, { ecmaVersion: 'latest', locations: true }))
  assert.equal(ligne('function f(n) {\n  return f(n + 1);\n}\nf(1);'), 2)
  assert.equal(ligne('let n = 1;\nconst f = () => g();\nconst g = () => f();'), 2)
  assert.equal(ligne('let n = 1;'), null)
})
test('une promesse ne parle pas après la fin du programme', async () => {
  let ecran = ''
  lancerMoteur('Promise.resolve().then(() => console.log("tard"));\nconsole.log("fin");', { ecrire: (t) => { ecran += t } })
  await new Promise((ok) => setTimeout(ok, 5))
  assert.equal(ecran, 'fin\n')
})
test('push redevient normal après un programme', () => {
  const avant = Array.prototype.push
  lancer('let l = [];\nl.push(1);\nrate()')
  assert.equal(Array.prototype.push, avant)
})

for (const [code, ligne, motif] of [
  ['console.log("a)', 1, /guillemet/],
  ['console.log("a"', 1, /Tu as ouvert \(/],
  ['console.log("a");\nif (1 < 2) {\n  console.log("b");', 2, /Tu as ouvert \{/],
  ['if (1 < 2) {\n}\n}', 3, /en trop/],
  ['console.log("a" "b")', 1, /virgule/],
  ['console.log(Bonjour toi)', 1, /guillemets/],
  ['console.lgo("a")', 1, /« \.log »/],
  ['Console.log("a")', 1, /« console »/],
  ['let score = 1;\nconsole.log(scroe);', 2, /« score »/],
  ['score = 5;', 1, /let score$/],
  ['console.log(bonjour)', 1, /guillemets/],
  ['let a = 1;\nlet a = 2;', 2, /existe déjà/],
  ['const a = 1;\na = 2;', 2, /const/],
  ['console.log(a);\nlet a = 1;', 1, /plus haut/],
  ['let a = 3;\nif (a = 3) {\n}', 2, /===/],
  ['let a = 3;\nif (a => 3 {\n}', 2, />=/],
  ['let a = 3;\nif a === 3 {\n}', 2, /parenthèses/],
  ['let a = 3;\nif (a === 3):\n  console.log(a)', 2, /accolades/],
  ['let a = 3;\nif (a === 3) {\n} elif (a === 4) {\n}', 3, /else if/],
  ['let a = 3;\n}\nelse {\n}', 2, /en trop/],
  ['# bonjour', 1, /\/\//],
  ['print("a")', 1, /console\.log/],
  ['let n = input("? ")', 1, /prompt/],
  ['let a = True;', 1, /true/],
  ['console.log(“a”)', 1, /guillemets/],
  ['let t = [1];\nconsole.log(t[4].nom);', 2, /« \.nom »/],
  ['let mot = "a";\nmot.touppercase();', 2, /toUpperCase/],
  ['let mot = "a";\nmot();', 2, /pas une fonction/],
  ['function f(n) {\n  return f(n + 1);\n}\nf(1);', 2, /elle-même/],
  ['let t = "abcdefgh";\nwhile (true) {\n  t = t + t;\n}', 3, /mémoire est pleine/],
  ['let l = [];\nwhile (true) {\n  l.push(1);\n}', 3, /mémoire est pleine/],
  ['while (true) {\n  console.log("a");\n}', 2, /ne s’arrête jamais/],
  ['throw "zut";', null, /zut/],
  ['for (i = 0; i < 3; i++) {\n}', 1, /mets let devant/],
  ['let l = [1];\nfor (n of l) {\n}', 2, /mets let devant/],
  ['for (let i = 0, i < 3, i++) {\n}', 1, /points-virgules/],
  ['for (let i of range(3)) {\n}', 1, /Python.*i\+\+/],
  ['for n in range(3):\n  console.log(n)', 1, /accolades/],
  ['let l = [1];\nl.append(2);', 2, /« \.push »/],
  ['setTimeout(() => {}, 10);', 1, /setTimeout/],
  ['import x from "y";', 1, /import/],
])
  test(`erreur expliquée : ${JSON.stringify(code)}`, () => {
    const { erreur } = lancer(code)
    assert.ok(erreur, 'une erreur était attendue')
    assert.match(erreur.explication, motif)
    assert.equal(erreur.ligne, ligne)
  })

for (const [nom, code, ligne, motif] of [
  ['while (true)', 'let n = 0;\nwhile (true) {\n  n++;\n}', 2, /rien ne lui dit de finir/],
  ['for (;;)', 'for (;;) {}', 1, /rien ne lui dit de finir/],
  ['variable oubliée', 'let vies = 3;\nlet x = 0;\nwhile (vies > 0) {\n  x++;\n}', 3, /« vies » ne change pas/],
  ['mauvais sens', 'let n = 5;\nwhile (n > 0) {\n  n = n + 1;\n}', 2, /n vaut \d+/],
  ['for dans le mauvais sens', 'for (let i = 0; i < 10; i--) {\n}', 1, /i vaut -\d+/],
  ['modifiée dans une fonction', 'let n = 1;\nfunction f() { n++; }\nwhile (n > 0) {\n  f();\n}', 3, /n vaut \d+/],
  ['erreurs avalées', 'while (true) {\n  try {\n    while (true) {}\n  } catch {}\n}', 1, /rien ne lui dit/],
])
  test(`boucle infinie expliquée : ${nom}`, () => {
    const { erreur } = lancer(code, [], 50)
    assert.equal(erreur.ligne, ligne)
    assert.match(erreur.explication, motif)
    assert.equal(erreur.type, '')
  })

test('une vérification dit si le programme plante, ne finit pas ou questionne trop', () => {
  assert.match(verifier('rate()', 'essai()').message, /erreur/)
  let n = 0
  assert.match(verifier('while (true) {}', 'essai()', { interrompu: () => ++n > 5 }).message, /jamais/)
  assert.match(verifier('prompt("a"); prompt("b")', 'essai(["x"])').erreur.explication, /plus de questions/)
  assert.match(verifier('let x = 1', 'essai().variables.x.y.z').message, /genre de valeur/)
  assert.equal(verifier('let n = prompt("? ")', 'essai(["x"])').sortie, '? x\n')
})
test('le hasard est imposé pendant une vérification, puis redevient libre', () => {
  const avant = Math.random
  assert.ok(verifier('let n = Math.floor(Math.random() * 20) + 1;', 'exige(essai([], { hasard: 0.675 }).variables.n === 14, "non")').ok)
  assert.equal(Math.random, avant)
})
test('une fonction qui plante ou tourne sans fin quand le contrôle l’appelle est expliquée', () => {
  const v = verifier('function f(l) {\n  return l.a.b;\n}', 'essai().variables.f({})')
  assert.equal(v.erreur.ligne, 2)
  let n = 0
  const w = verifier('function f() {\n  while (true) {}\n}', 'essai().variables.f()', { interrompu: () => ++n > 5 })
  assert.match(w.message, /jamais/)
  assert.equal(w.erreur.ligne, 2)
})
test('le carnet reconnaît les mots de JavaScript, et ses idées fonctionnent', () => {
  const langue = { mots: AIDE, commentaire: '//', idees: IDEES }
  assert.deepEqual([...motsDe('let a = "for"; // while\nconsole.log(a.length)', langue)], ['let', 'console.log', 'length'])
  const c = new Carnet(undefined, langue)
  c.proposer()
  assert.equal(c.total.idee, IDEES[0].question)
  const mots = new Set(AIDE.map(([m]) => m))
  for (const { mots: requis, question, exemple } of IDEES) {
    assert.ok(requis.every((m) => mots.has(m)), question)
    assert.equal(lancer(exemple, ['a', 'fini']).erreur, null, question)
  }
})
