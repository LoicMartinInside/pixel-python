// Python tourne ici, à part de l'écran : un programme qui boucle ne bloque jamais l'application.
import moteur from './moteur.py?raw'
import { DEBUT_TOUCHES, TAILLE_REPONSE } from '../touches.js'
import tortue from './turtle.py?raw'
import pixel from './pixel.py?raw'

let py, lancer, verifier, etat, octets, tenues, vigie, interruption, clavierDemande
let texte = '', dessins = [], formes = [], dernierEnvoi = 0

function vider() {
  if (texte) postMessage({ type: 'texte', texte })
  if (dessins.length) postMessage({ type: 'dessins', dessins })
  if (formes.length) postMessage({ type: 'formes', formes })
  texte = ''
  dessins = []
  formes = []
  dernierEnvoi = performance.now()
}
const viderSiBesoin = () => performance.now() - dernierEnvoi > 40 && vider()

const ecrire = (t) => { texte += t; viderSiBesoin() }
const dessiner = (json) => { dessins.push(JSON.parse(json)); viderSiBesoin() }

const afficher = (json) => {
  const a = JSON.parse(json)
  if (a.t === 'fond') formes = [] // ce qui était dessous ne se verra jamais
  formes.push(a)
  // pause() envoie chaque image entière ; ceci ne sert qu'aux programmes sans pause.
  if (performance.now() - dernierEnvoi > 200) vider()
}
const sommeil = new Int32Array(new SharedArrayBuffer(4))
// Pendant une attente, la surveillance des boucles infinies se met en pause.
const patienter = (attente) => {
  Atomics.add(vigie, 0, 1)
  attente()
  Atomics.add(vigie, 0, 1)
}
const dormir = (s) => { vider(); patienter(() => Atomics.wait(sommeil, 0, 0, s * 1000)) }
const sauver = (json) => postMessage({ type: 'fichiers', fichiers: JSON.parse(json) })

// appuyee() : 1 = tenue, 2 = tapée depuis la dernière lecture (un appui très bref n'est jamais perdu).
const estTenue = (i) => {
  if (!clavierDemande) {
    clavierDemande = true
    postMessage({ type: 'clavier' })
  }
  return Atomics.and(tenues, i, 1) !== 0
}

// input() et touche() : on s'endort jusqu'à ce que l'écran dépose la réponse dans la mémoire partagée.
const demander = () => attendre('question')
const attendreTouche = () => attendre('touche')
function attendre(type) {
  vider()
  Atomics.store(etat, 0, 0)
  postMessage({ type })
  patienter(() => Atomics.wait(etat, 0, 0))
  return new TextDecoder().decode(octets.slice(0, etat[1]))
}

async function demarrer({ tampon, base, ...partage }) {
  ;({ vigie, interruption } = partage)
  etat = new Int32Array(tampon, 0, 2)
  octets = new Uint8Array(tampon, 8, TAILLE_REPONSE)
  tenues = new Uint8Array(tampon, DEBUT_TOUCHES)
  const { loadPyodide } = await import(/* @vite-ignore */ base + 'pyodide.mjs')
  py = await loadPyodide({ indexURL: base })
  py.setInterruptBuffer(interruption)
  py.FS.writeFile('/home/pyodide/turtle.py', tortue)
  py.FS.writeFile('/home/pyodide/pixel.py', pixel)
  py.FS.writeFile('/home/pyodide/moteur.py', moteur)
  const module = py.pyimport('moteur')
  lancer = module.lancer
  verifier = module.verifier
  postMessage({ type: 'pret' })
}

onmessage = async ({ data }) => {
  try {
    if (interruption) Atomics.store(interruption, 0, 0)
    if (data.type === 'demarrer') await demarrer(data)
    if (data.type === 'lancer') {
      clavierDemande = false
      tenues.fill(0)
      const fin = JSON.parse(lancer(data.code, ecrire, demander, dessiner, JSON.stringify(data.fichiers), afficher, attendreTouche, dormir, sauver, estTenue))
      vider()
      postMessage({ type: 'fin', ...fin })
    }
    if (data.type === 'verifier')
      postMessage({ type: 'verdict', ...JSON.parse(verifier(data.code, data.controle)) })
  } catch (e) {
    postMessage({ type: data.type === 'demarrer' ? 'panne' : 'plantage', message: String(e?.message ?? e) })
  }
}
