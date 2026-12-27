// Chaque solution doit réussir, chaque code de départ doit échouer. Vérifie aussi les explications d'erreurs.
import test, { before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'
import { lecons, idMission } from '../src/lecons/index.js'

let moteur, py
const interruption = new Uint8Array(1)
before(async () => {
  py = await loadPyodide()
  py.setInterruptBuffer(interruption)
  for (const f of ['turtle.py', 'pixel.py', 'moteur.py'])
    py.FS.writeFile('/home/pyodide/' + f, readFileSync(new URL('../src/python/' + f, import.meta.url)))
  moteur = py.pyimport('moteur')
})
const verifier = (code, m) => JSON.parse(moteur.verifier(code, m.controle))

for (const lecon of lecons) {
  test(`${lecon.id} : les étapes désignent des lignes du code`, () => {
    const n = lecon.code.split('\n').length
    for (const e of lecon.etapes) assert.ok(!e.ligne || e.ligne <= n)
    assert.equal(lecon.missions.length, 3)
  })
  lecon.missions.forEach((m, i) => {
    test(`${idMission(lecon, i)} : la solution réussit`, () => {
      const v = verifier(m.solution, m)
      assert.ok(v.ok, JSON.stringify(v))
    })
    test(`${idMission(lecon, i)} : le code de départ échoue avec un message`, () => {
      const v = verifier(m.depart, m)
      assert.equal(v.ok, false)
      assert.ok(v.message)
    })
  })
}

function lancer(code, reponses = []) {
  let ecran = ''
  const dessins = []
  const r = JSON.parse(moteur.lancer(code, (t) => (ecran += t), () => reponses.shift(), (d) => dessins.push(JSON.parse(d))))
  return { ecran, dessins, ...r }
}

test('lancer : affichage, question et réponse', () => {
  const r = lancer('n = input("Nom ? ")\nprint("Salut", n)', ['Zoé'])
  assert.equal(r.ecran, 'Nom ? Salut Zoé\n')
  assert.equal(r.erreur, null)
})
test('lancer : la tortue transmet ses mouvements et le cercle se referme', () => {
  const r = lancer('import turtle\nt = turtle.Turtle()\nt.circle(50)')
  const l = r.dessins.filter((d) => d.t === 'ligne')
  assert.ok(Math.hypot(l.at(-1).x2, l.at(-1).y2) < 0.01)
})
test('une boucle qui écrit sans fin est arrêtée', () => {
  assert.match(lancer('while True:\n    print("a")').erreur.explication, /ne s'arrête jamais/)
})
// Comme dans l'application : la demande d'arrêt arrive pendant que la boucle tourne.
function interrompu(code) {
  let n = 0
  const r = JSON.parse(moteur.lancer(code, () => { if (++n === 50) interruption[0] = 2 }, () => '', () => {}))
  interruption[0] = 0
  return r.erreur
}
for (const [nom, code, ligne, motif] of [
  ['while True', 'n = 0\nwhile True:\n    print(n)', 2, /rien ne lui dit de finir/],
  ['variable oubliée', 'vies = 3\nx = 0\nwhile vies > 0:\n    print(x)', 3, /« vies » ne change pas/],
  ['mauvais sens', 'n = 5\nwhile n > 0:\n    n = n + 1\n    print(n)', 2, /n vaut \d+/],
  ['dans une fonction', 'def f():\n    k = 1\n    while k != 0:\n        k = k + 2\n        print(k)\nf()', 3, /k vaut \d+/],
  ['jeu sans pause', 'from pixel import *\nwhile True:\n    print(1)', 2, /pause\(0\.03\)/],
  ['liste vidée par une méthode', 'l = [1]\nwhile len(l) > 0:\n    l.append(1)\n    print(l.pop())', 2, /trop longtemps/],
])
  test(`boucle infinie expliquée : ${nom}`, () => {
    const e = interrompu(code)
    assert.equal(e.ligne, ligne)
    assert.match(e.explication, motif)
    assert.equal(e.type, '')
  })
for (const [nom, code, motif] of [
  ['fonction sans return', 'def double(n):\n    n * 2\nr = double(4)\nprint(r + 1)', /« r » ne contient rien.*ligne 3.*« double » ne renvoie rien/],
  ['appel direct', 'def double(n):\n    print(n * 2)\nprint(double(4) + 1)', /« double » ne renvoie rien/],
  ['return oublié dans un cas', 'def f(n):\n    if n > 5:\n        return n\nprint(f(1) + 1)', /tous les cas/],
  ['l = l.append', 'l = [1]\nl = l.append(2)\nl.append(3)', /ligne 2.*« \.append\(\) ».*sans « l = »/],
  ['méthode sur None', 'def nom():\n    print("Zoé")\nprint(nom().upper())', /« nom » ne renvoie rien/],
  ['x = print', 'x = print("a")\nprint(x[0])', /print affiche/],
  ['x = None', 'x = None\nfor i in x:\n    print(i)', /vraie valeur/],
])
  test(`None expliqué : ${nom}`, () => assert.match(lancer(code).erreur.explication, motif))
test('le temps est simulé pendant une vérification', () => {
  const controle = `
r = essai(touches=["a"], delais=[2.5])
exige(abs(r.variables["d"] - 5.5) < 0.05 and 5.4 < r.duree < 5.7, str(r.variables["d"]))`
  const t0 = Date.now()
  const v = JSON.parse(moteur.verifier('import time\nfrom pixel import *\nt = time.time()\npause(1)\ntime.sleep(2)\ntouche()\nd = time.time() - t', controle))
  assert.ok(v.ok, v.message)
  assert.ok(Date.now() - t0 < 1000)
})
test('un chronomètre reste juste si l’horloge du système recule', () => {
  py.runPython('import time\n_vraie = time.time\n_n = [0]\ndef _folle():\n    _n[0] += 1\n    return 1e9 - 6 * _n[0]\ntime.time = _folle')
  let ecran = ''
  moteur.lancer('import time\nt = time.time()\nprint(0 <= time.time() - t < 1)', (t) => (ecran += t), () => '', () => {}, '{}', () => {}, () => '', () => {}, () => {}, () => false)
  assert.equal(py.runPython('r = time.time is _folle\ntime.time = _vraie\nr'), true)
  assert.equal(ecran, 'True\n')
})
test('chr hors limites est expliqué', () => assert.match(lancer('print(chr(9999999999))').erreur.explication, /Aucune lettre/))
test('un texte géant et un nombre géant sont expliqués', () => {
  assert.match(lancer('t = "abcdefgh"\nwhile True:\n    t = t + t').erreur.explication, /mémoire est pleine/)
  assert.match(lancer('print(2.0 ** 5000)').erreur.explication, /trop grand/)
})
test('une fonction qui plante pendant la vérification est expliquée', () => {
  const m = lecons.find((l) => l.id === 'booleens').missions[2]
  const v = verifier('def solide(mot):\n    x = None\n    return len(x) > 8', m)
  assert.equal(v.ok, false)
  assert.equal(v.erreur.ligne, 3)
})
test('un contrôle qui reçoit une valeur imprévue ne plante pas', () => {
  const v = JSON.parse(moteur.verifier('x = None', 'r = essai()\nexige(r.variables["x"] + 1 == 2, "non")'))
  assert.equal(v.ok, false)
  assert.match(v.message, /genre de valeur/)
})
test('input() reste utilisable après une exécution', () => {
  lancer('print(1)')
  assert.equal(lancer('print(input())', ['ok']).ecran, 'ok\n')
})

function jouer(code, { touches = [], fichiers = {} } = {}) {
  const formes = [], sauvegardes = [], sommeils = []
  let ecran = ''
  const r = JSON.parse(moteur.lancer(code, (t) => (ecran += t), () => '', () => {}, JSON.stringify(fichiers),
    (f) => formes.push(JSON.parse(f)), () => touches.shift(), (s) => sommeils.push(s), (j) => sauvegardes.push(JSON.parse(j))))
  return { ecran, formes, sommeils, fichiers: sauvegardes.at(-1), ...r }
}
test('pixel : formes, touches et sons arrivent à l’écran', () => {
  const r = jouer('from pixel import *\ncercle(1, 2, 3, "red")\nprint(touche())\nnote("la", 0.25)', { touches: ['haut'] })
  assert.equal(r.ecran, 'haut\n')
  assert.deepEqual(r.formes.map((f) => f.t), ['cercle', 'note'])
  assert.deepEqual(r.sommeils, [0.25])
})
test('pixel : appuyee() et bip() n’arrêtent pas le programme', () => {
  const f = [], s = []
  let ecran = ''
  moteur.lancer('from pixel import *\nprint(appuyee("bas"), appuyee("a"))\nbip("do")', (t) => (ecran += t), () => '', () => {}, '{}',
    (x) => f.push(x), () => '', (x) => s.push(x), () => {}, (i) => i === 1)
  assert.equal(ecran, 'True False\n')
  assert.equal(f.length, 1)
  assert.deepEqual(s, [])
})
test('fichiers : relus, modifiés et gardés, même sans refermer', () => {
  const r = jouer('print(open("a.txt").read())\nf = open("b.txt", "w")\nf.write("été")', { fichiers: { 'a.txt': 'salut' } })
  assert.equal(r.ecran, 'salut\n')
  assert.deepEqual(r.fichiers, { 'a.txt': 'salut', 'b.txt': 'été' })
})
test('fichiers : un espace trop gros n’est pas gardé', () => {
  const r = jouer('open("a.txt", "w").write("x" * 300000)')
  assert.equal(r.trop_gros, true)
  assert.equal(r.fichiers, undefined)
})
test('une vérification ne laisse pas de fichiers au lancement suivant', () => {
  verifier('open("x.txt", "w").write("1")', { controle: 'essai()' })
  assert.match(jouer('open("x.txt")').erreur.explication, /n'existe pas/)
})

const erreurs = [
  ['pritn("a")', 1, /print/],
  ['Print("a")', 1, /« print »/],
  ['print("a)', 1, /guillemet/],
  ['print("a"', 1, /refermé/],
  ['if 1 == 1\n    print(1)', 1, /deux-points/],
  ['if 1 == 1:\nprint(1)', 2, /décalée/],
  ['a = 1\n  b = 2', 2, /sans raison/],
  ['a = 3\nif a = 3:\n    print(a)', 2, /==/],
  ['a = 1\nprint("a" + a)', 2, /mélanges/],
  ['int("chat")', 1, /nombre entier/],
  ['print(1 / 0)', 1, /zéro/],
  ['l = [1]\nprint(l[3])', 2, /numéro 0/],
  ['l = []\nl.apend(1)', 2, /append/],
  ['print "a"', 1, /parenthèses/],
  ['def f(n):\n    return n\nf()', 3, /Il manque/],
  ['print(bonjour)', 1, /guillemets/],
  ['print(“a”)', 1, /guillemets/],
  ['open("rien.txt")', 1, /« rien.txt » n'existe pas/],
  ['f = open("a", "w")\nf.write(3)', 2, /str\(/],
  ['f = open("a", "w")\nf.read()', 2, /bonne façon/],
  ['with open("a", "w") as f:\n    pass\nf.write("a")', 3, /déjà refermé/],
  ['from pixel import *\ncercle("a", 1, 2)', 2, /doit être un nombre/],
  ['from pixel import *\nappuyee("dorite")', 2, /ne connais pas la touche/],
  ['from pixel import *\nnote("dou")', 2, /ne connais pas la note/],
]
for (const [code, ligne, motif] of erreurs)
  test(`erreur expliquée : ${JSON.stringify(code)}`, () => {
    const { erreur } = lancer(code)
    assert.match(erreur.explication, motif)
    assert.equal(erreur.ligne, ligne)
  })
