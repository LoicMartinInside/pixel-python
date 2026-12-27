// Rejoue les mouvements de la tortue sur un canevas. Le centre est (0, 0), y monte vers le haut.
const COTE = 440

export class Dessin {
  #ctx
  #feuille
  #file = []
  #segments = []
  #remplissage = null
  #tortue
  #image = 0
  #debut = 0
  #attentes = []

  constructor(canvas) {
    const d = Math.max(2, window.devicePixelRatio)
    canvas.width = canvas.height = COTE * d
    this.#feuille = document.createElement('canvas')
    this.#feuille.width = this.#feuille.height = COTE * d
    for (const c of [canvas, this.#feuille])
      c.getContext('2d').setTransform(d, 0, 0, -d, (COTE * d) / 2, (COTE * d) / 2)
    this.#ctx = canvas.getContext('2d')
    this.effacer()
  }

  effacer() {
    cancelAnimationFrame(this.#image)
    this.#image = 0
    this.#file = []
    this.#remplissage = null
    this.#tortue = { x: 0, y: 0, cap: 0 }
    this.#papier('#ffffff')
    this.#peindre()
    this.#attentes.splice(0).forEach((f) => f())
  }

  ajouter(actions) {
    this.#file.push(...actions)
    if (!this.#image) {
      this.#debut = performance.now()
      this.#image = requestAnimationFrame(this.#avancer)
    }
  }

  fini() {
    return this.#image ? new Promise((ok) => this.#attentes.push(ok)) : Promise.resolve()
  }

  #papier(couleur) {
    const f = this.#feuille.getContext('2d')
    f.fillStyle = couleur
    f.fillRect(-COTE / 2, -COTE / 2, COTE, COTE)
  }

  #tracer(ctx, a, part = 1) {
    ctx.beginPath()
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = 'black' // couleur de secours si le nom est inconnu
    ctx.strokeStyle = a.couleur
    ctx.lineWidth = a.taille
    ctx.moveTo(a.x1, a.y1)
    ctx.lineTo(a.x1 + (a.x2 - a.x1) * part, a.y1 + (a.y2 - a.y1) * part)
    ctx.stroke()
  }

  #terminer(a) {
    const f = this.#feuille.getContext('2d')
    if (a.t === 'ligne' || a.t === 'saut') {
      if (a.t === 'ligne') this.#tracer(f, a)
      this.#remplissage?.points.push([a.x2, a.y2])
      if (a.t === 'ligne') this.#remplissage?.traits.push(a)
      this.#tortue = { x: a.x2, y: a.y2, cap: a.cap }
    } else if (a.t === 'tourne') this.#tortue.cap = a.cap
    else if (a.t === 'papier') this.#papier(a.couleur)
    else if (a.t === 'debut_fond') this.#remplissage = { points: [[a.x, a.y]], traits: [] }
    else if (a.t === 'fin_fond' && this.#remplissage) {
      f.beginPath()
      f.fillStyle = 'black'
      f.fillStyle = a.couleur
      this.#remplissage.points.forEach(([x, y]) => f.lineTo(x, y))
      f.fill()
      this.#remplissage.traits.forEach((t) => this.#tracer(f, t))
      this.#remplissage = null
    } else if (a.t === 'point') {
      f.beginPath()
      f.fillStyle = 'black'
      f.fillStyle = a.couleur
      f.arc(a.x, a.y, a.taille / 2, 0, 7)
      f.fill()
    }
  }

  #avancer = (maintenant) => {
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    let courant = null
    while (this.#file.length) {
      const a = this.#file[0]
      const bouge = a.t === 'ligne' || a.t === 'saut'
      const base = bouge ? 380 : a.t === 'tourne' ? 140 : 0
      const duree = calme ? 0 : base / Math.max(1, this.#file.length / 12)
      const part = duree ? Math.max(0, maintenant - this.#debut) / duree : 1
      if (part < 1) {
        courant = { a, part, bouge }
        break
      }
      this.#terminer(a)
      this.#file.shift()
      this.#debut += duree
    }
    this.#peindre(courant)
    if (this.#file.length) this.#image = requestAnimationFrame(this.#avancer)
    else {
      this.#image = 0
      this.#attentes.splice(0).forEach((f) => f())
    }
  }

  #peindre(courant) {
    const c = this.#ctx
    c.save()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.drawImage(this.#feuille, 0, 0)
    c.restore()
    let { x, y, cap } = this.#tortue
    if (courant?.bouge) {
      const { a, part } = courant
      if (a.t === 'ligne') this.#tracer(c, a, part)
      x = a.x1 + (a.x2 - a.x1) * part
      y = a.y1 + (a.y2 - a.y1) * part
    } else if (courant?.a.t === 'tourne') {
      cap += ((((courant.a.cap - cap + 180) % 360) + 360) % 360 - 180) * courant.part
    }
    c.save()
    c.translate(x, y)
    c.rotate((cap * Math.PI) / 180)
    c.strokeStyle = '#14213d'
    c.lineWidth = 2
    const rond = (px, py, rx, ry, couleur) => {
      c.beginPath()
      c.ellipse(px, py, rx, ry, 0, 0, 7)
      c.fillStyle = couleur
      c.fill()
      c.stroke()
    }
    for (const [px, py] of [[-7, 9], [-7, -9], [7, 9], [7, -9]]) rond(px, py, 4, 4, '#8bd450')
    rond(15, 0, 5, 5, '#8bd450')
    rond(0, 0, 12, 10, '#2fb65d')
    c.restore()
  }
}
