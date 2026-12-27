// L'écran du module `pixel` : formes, touches du clavier et sons.
const NOMS = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite', ' ': 'espace', Enter: 'entrée' }

export class Ecran {
  #canvas
  #ctx
  #repondre
  #tenir
  #tenues = new Map() // touche physique → nom
  #attendue = false
  #touches = []
  #audio = null
  #sons = new Set()

  constructor(canvas, { repondre, tenir }) {
    this.#canvas = canvas
    this.#repondre = repondre
    this.#tenir = tenir
    const d = Math.max(2, window.devicePixelRatio)
    canvas.width = 400 * d
    canvas.height = 300 * d
    this.#ctx = canvas.getContext('2d')
    this.#ctx.scale(d, d)
    canvas.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return
      const nom = NOMS[e.key] ?? (e.key.length === 1 ? e.key.toLowerCase() : null)
      if (!nom) return
      e.preventDefault()
      this.#tenues.set(e.code, nom)
      this.#tenir(nom, true)
      if (this.#attendue) this.#donner(nom)
      else if (this.#touches.length < 3) this.#touches.push(nom)
    })
    canvas.addEventListener('keyup', (e) => {
      const nom = this.#tenues.get(e.code)
      if (nom) this.#tenir(nom, false)
      this.#tenues.delete(e.code)
    })
    // Si on quitte l'écran touche enfoncée, elle ne doit pas rester coincée.
    canvas.addEventListener('blur', () => {
      this.#tenues.forEach((nom) => this.#tenir(nom, false))
      this.#tenues.clear()
    })
    this.effacer()
  }

  effacer() {
    this.#attendue = false
    this.#touches = []
    this.taire()
    this.dessiner([{ t: 'fond', couleur: 'white' }])
  }

  #donner(nom) {
    this.#attendue = false
    this.#repondre(nom)
  }

  prendreClavier() {
    this.#canvas.focus()
  }

  attendreTouche() {
    this.prendreClavier()
    this.#attendue = true
    if (this.#touches.length) this.#donner(this.#touches.shift())
  }

  dessiner(formes) {
    const c = this.#ctx
    for (const a of formes) {
      if (a.t === 'note') {
        this.#jouer(a)
        continue
      }
      c.fillStyle = 'black' // couleur de secours si le nom est inconnu
      c.fillStyle = a.couleur
      if (a.t === 'fond') c.fillRect(0, 0, 400, 300)
      else if (a.t === 'rect') c.fillRect(a.x, a.y, a.l, a.h)
      else if (a.t === 'cercle') {
        c.beginPath()
        c.arc(a.x, a.y, a.r, 0, 7)
        c.fill()
      } else if (a.t === 'texte') {
        c.font = `700 ${a.taille}px 'Atkinson Hyperlegible', sans-serif`
        c.textBaseline = 'top'
        c.fillText(a.texte, a.x, a.y)
      }
    }
  }

  #jouer({ ton, duree }) {
    this.#audio ??= new AudioContext()
    const t = this.#audio.currentTime
    const son = this.#audio.createOscillator()
    const volume = this.#audio.createGain()
    son.type = 'triangle'
    son.frequency.value = 261.63 * 2 ** (ton / 12)
    volume.gain.setValueAtTime(0, t)
    volume.gain.linearRampToValueAtTime(0.25, t + 0.015)
    volume.gain.setValueAtTime(0.25, t + duree * 0.7)
    volume.gain.linearRampToValueAtTime(0, t + duree)
    son.connect(volume).connect(this.#audio.destination)
    son.start(t)
    son.stop(t + duree)
    this.#sons.add(son)
    son.onended = () => this.#sons.delete(son)
  }

  taire() {
    this.#sons.forEach((s) => s.stop())
    this.#sons.clear()
  }

  fermer() {
    this.taire()
    this.#audio?.close()
  }
}
