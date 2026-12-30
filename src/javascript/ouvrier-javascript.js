// Les programmes JavaScript tournent ici, à part de l'écran. Dans l'application, ce fichier est le seul
// à pouvoir exécuter du code écrit par l'enfant, et il n'a accès à aucune adresse (electron/main.cjs).
import { TAILLE_REPONSE } from '../touches.js'
import { lancer, verifier } from './moteur.js'

let etat, octets, vigie, interruption
let texte = '', dernierEnvoi = 0

function vider() {
  if (texte) postMessage({ type: 'texte', texte })
  texte = ''
  dernierEnvoi = performance.now()
}
const ecrire = (t) => {
  texte += t
  if (performance.now() - dernierEnvoi > 40) vider()
}
// prompt() : on s'endort jusqu'à ce que l'écran dépose la réponse dans la mémoire partagée.
function demander() {
  vider()
  Atomics.store(etat, 0, 0)
  postMessage({ type: 'question' })
  Atomics.add(vigie, 0, 1) // la surveillance des boucles infinies se met en pause
  Atomics.wait(etat, 0, 0)
  Atomics.add(vigie, 0, 1)
  return new TextDecoder().decode(octets.slice(0, etat[1]))
}
const interrompu = () => interruption[0] !== 0

onmessage = ({ data }) => {
  if (data.type === 'demarrer') {
    ;({ vigie, interruption } = data)
    etat = new Int32Array(data.tampon, 0, 2)
    octets = new Uint8Array(data.tampon, 8, TAILLE_REPONSE)
    return postMessage({ type: 'pret' })
  }
  try {
    Atomics.store(interruption, 0, 0)
    if (data.type === 'lancer') {
      const fin = lancer(data.code, { ecrire, demander, interrompu })
      vider()
      postMessage({ type: 'fin', ...fin })
    }
    if (data.type === 'verifier') postMessage({ type: 'verdict', ...verifier(data.code, data.controle, { interrompu }) })
  } catch (e) {
    postMessage({ type: 'plantage', message: String(e?.message ?? e) })
  }
}
