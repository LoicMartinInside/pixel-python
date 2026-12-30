// Pilote depuis l'écran l'ouvrier qui exécute les programmes, quel que soit le langage.
import { DEBUT_TOUCHES, TAILLE_REPONSE, TOUCHES } from './touches.js'

// Surveillance des boucles infinies : on compte des battements de 250 ms sans pause ni question.
// (Des battements plutôt qu'une horloge : une mise en veille de l'ordinateur ne compte pas.)
const BATTEMENT = 250
const LIMITE_LANCER = 5_000 / BATTEMENT
const LIMITE_VERIF = 10_000 / BATTEMENT
const DELAI_COUPURE = 1_500 / BATTEMENT // si le programme n'obéit pas à la demande d'arrêt

export class Moteur extends EventTarget {
  #creer // fabrique un ouvrier neuf
  #ouvrier
  #tampon
  #vigie
  #interruption
  #pret
  #attente = null // { resoudre, minuteur }

  constructor(creer) {
    super()
    this.#creer = creer
    this.#demarrer()
  }

  get occupe() {
    return this.#attente !== null
  }

  #demarrer() {
    this.#tampon = new SharedArrayBuffer(DEBUT_TOUCHES + TOUCHES.length)
    this.#vigie = new Int32Array(new SharedArrayBuffer(4)) // change à chaque attente ; impair = en attente
    this.#interruption = new Uint8Array(new SharedArrayBuffer(1))
    this.#ouvrier = this.#creer()
    this.#pret = new Promise((ok, echec) => {
      this.#ouvrier.onmessage = ({ data }) => {
        if (data.type === 'pret') ok(), this.#signaler('pret')
        else if (data.type === 'plantage') this.arreter({ plantage: true }) // l'ouvrier est cassé : on en prépare un neuf
        else if (data.type === 'panne') echec(new Error(data.message)), this.#finir({ panne: data.message }), this.#signaler('panne', data)
        else if (data.type === 'fin' || data.type === 'verdict') this.#finir(data)
        else this.#signaler(data.type, data)
      }
      this.#ouvrier.onerror = (e) => {
        echec(new Error(e.message))
        this.#finir({ panne: e.message })
        this.#signaler('panne', { message: e.message })
      }
    })
    this.#pret.catch(() => {})
    this.#ouvrier.postMessage({
      type: 'demarrer',
      tampon: this.#tampon,
      vigie: this.#vigie,
      interruption: this.#interruption,
      base: new URL('pyodide/', document.baseURI).href,
    })
  }

  #signaler(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }))
  }

  #finir(resultat) {
    if (!this.#attente) return
    clearInterval(this.#attente.minuteur)
    const { resoudre } = this.#attente
    this.#attente = null
    resoudre(resultat)
  }

  #envoyer(message, limite) {
    return new Promise((resoudre) => {
      const attente = { resoudre }
      this.#attente = attente
      this.#pret.then(
        () => {
          if (this.#attente !== attente) return
          this.#ouvrier.postMessage(message)
          attente.minuteur = this.#surveiller(limite)
        },
        (e) => this.#attente === attente && this.#finir({ panne: e.message }),
      )
    })
  }

  // Demande d'abord au programme de s'arrêter (il sait alors dire à quelle ligne), puis coupe s'il n'obéit pas.
  #surveiller(limite) {
    let vue = -1, n = 0
    return setInterval(() => {
      const v = Atomics.load(this.#vigie, 0)
      if (v !== vue || v % 2) {
        vue = v
        n = 0
        return
      }
      n++
      if (n === limite) Atomics.store(this.#interruption, 0, 2)
      else if (n >= limite + DELAI_COUPURE) this.arreter({ tropLong: true })
    }, BATTEMENT)
  }

  lancer(code, fichiers) {
    return this.#envoyer({ type: 'lancer', code, fichiers }, LIMITE_LANCER)
  }

  verifier(code, controle) {
    return this.#envoyer({ type: 'verifier', code, controle }, LIMITE_VERIF)
  }

  repondre(texte) {
    const etat = new Int32Array(this.#tampon, 0, 2)
    const mots = new TextEncoder().encode(texte).subarray(0, TAILLE_REPONSE)
    new Uint8Array(this.#tampon, 8).set(mots)
    etat[1] = mots.length
    Atomics.store(etat, 0, 1)
    Atomics.notify(etat, 0)
  }

  // Touche enfoncée ou relâchée, pour appuyee().
  tenir(nom, enfoncee) {
    const i = TOUCHES.indexOf(nom)
    if (i < 0) return
    const tenues = new Uint8Array(this.#tampon, DEBUT_TOUCHES)
    if (enfoncee) Atomics.or(tenues, i, 3)
    else Atomics.and(tenues, i, 2)
  }

  // Coupe net le programme en cours, puis prépare un ouvrier tout neuf.
  arreter(resultat = { arrete: true }) {
    if (!this.occupe) return
    this.#ouvrier.terminate()
    const { resoudre, minuteur } = this.#attente
    clearInterval(minuteur)
    this.#attente = null
    this.#signaler('redemarre')
    this.#demarrer()
    resoudre(resultat)
  }
}
