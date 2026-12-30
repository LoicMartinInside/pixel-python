// Carnet d'exploration : il compte ce que l'enfant essaie, pas seulement ce qu'il réussit.
import { AIDE } from './mots.js'

// Mots du langage présents dans un programme, hors textes et commentaires.
export function motsDe(code, { mots = AIDE, commentaire = '#' } = {}) {
  const connus = new Set(mots.map(([m]) => m))
  const nu = code.replace(new RegExp(String.raw`"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|${commentaire}.*`, 'g'), ' ')
  return new Set((nu.match(/console\.log|Math\.\w+|[^\W\d]\w*/gu) ?? []).filter((m) => connus.has(m)))
}

// Des expériences à tenter, de la plus simple à la plus avancée. `mots` : ce qu'il faut déjà avoir utilisé.
// `exemple` n'est pas montré : il sert à vérifier que l'expérience marche vraiment.
export const IDEES = [
  { mots: [], question: 'Que se passe-t-il si tu écris <code>print("ha" * 50)</code> ?', exemple: 'print("ha" * 50)' },
  { mots: ['print'], question: 'Jusqu’où Python sait-il compter ? Essaie <code>print(9 ** 99)</code>, puis encore plus grand.', exemple: 'print(9 ** 99)' },
  { mots: ['input', 'if'], question: 'Et si l’ordinateur devenait grognon quand on répond un mot de moins de 3 lettres ?', exemple: 'm = input("? ")\nif len(m) < 3:\n    print("Pfff")' },
  { mots: ['for', 'input'], question: 'Et si un robot répondait « Pourquoi ? » cinq fois de suite, comme un petit frère ?', exemple: 'for i in range(5):\n    input("Pourquoi ? ")' },
  { mots: ['for', 'forward', 'left'], question: 'Trace 36 traits avec la tortue en tournant de 170 à chaque fois. Et avec 100 ? Et avec 91 ?', exemple: 'from turtle import *\nfor i in range(36):\n    forward(120)\n    left(91)' },
  { mots: ['while'], question: 'En doublant 1 encore et encore, combien de tours faut-il pour dépasser un milliard ? Devine, puis vérifie !', exemple: 'n = 1\nt = 0\nwhile n < 1000000000:\n    n = n * 2\n    t = t + 1\nprint(t)' },
  { mots: ['append', 'for'], question: 'Et si tu écrivais une histoire dont chaque phrase est rangée dans une liste, puis lue à l’envers ?', exemple: 'l = ["a", "b"]\nfor i in range(len(l)):\n    print(l.pop())' },
  { mots: ['def'], question: 'Invente une fonction <code>cri(animal)</code>. Que répond-elle pour un animal qui n’existe pas ?', exemple: 'def cri(animal):\n    if animal == "chat":\n        return "Miaou"\n    return "Grumpf"\nprint(cri("licorne"))' },
  { mots: ['replace'], question: 'À quoi ressemble ta phrase préférée si toutes les voyelles deviennent des « o » ?', exemple: 'p = "salut toi"\nfor v in "aeiu":\n    p = p.replace(v, "o")\nprint(p)' },
  { mots: ['randint', 'for'], question: 'Si tu lances deux dés 1000 fois, quelle somme sort le plus souvent ? Fais ton pari avant !', exemple: 'from random import randint\nn = [0] * 13\nfor i in range(1000):\n    n[randint(1, 6) + randint(1, 6)] += 1\nprint(n)' },
  { mots: ['choice'], question: 'Et si l’ordinateur inventait des phrases, en piochant un animal, un verbe et un lieu au hasard ?', exemple: 'from random import choice\nprint(choice(["Le chat"]), choice(["danse"]), choice(["ici"]))' },
  { mots: ['chr'], question: 'Quelle image se cache derrière <code>chr(128512)</code> ? Et derrière les numéros voisins ?', exemple: 'for n in range(128512, 128520):\n    print(chr(n))' },
  { mots: ['open', 'write'], question: 'Et si ton programme se souvenait de toi, et te disait bonjour par ton prénom la fois suivante ?', exemple: 'with open("moi.txt", "w") as f:\n    f.write("Zoé")\nwith open("moi.txt") as f:\n    print("Bonjour", f.read())' },
  { mots: ['cercle', 'for'], question: 'À quoi ressemble l’écran avec 300 cercles posés au hasard ? Change leurs tailles et leurs couleurs.', exemple: 'from pixel import *\nfrom random import randint\nfor i in range(300):\n    cercle(randint(0, 400), randint(0, 300), randint(2, 20), "teal")' },
  { mots: ['touche', 'effacer'], question: 'Et si chaque touche du clavier donnait une couleur différente à l’écran ?', exemple: 'from pixel import *\nwhile True:\n    if touche() == "a":\n        effacer("red")\n    else:\n        effacer("blue")' },
  { mots: ['note'], question: 'Une mélodie tirée au hasard, est-ce que c’est joli ? Et si tu enlèves deux notes de la liste ?', exemple: 'from pixel import *\nfrom random import choice\nfor i in range(8):\n    note(choice(["do", "mi", "sol"]), 0.2)' },
  { mots: ['pause', 'cercle', 'while'], question: 'Et si tu n’effaçais pas l’écran entre deux images ? Regarde la trace que laisse ta balle.', exemple: 'from pixel import *\nx = 0\nwhile x < 400:\n    cercle(x, 150, 10, "red")\n    pause(0.03)\n    x = x + 5' },
  { mots: ['appuyee', 'pause'], question: 'Et si ton héros sautait sur la Lune ? Change la gravité de 1 en 0.3, et regarde.', exemple: 'from pixel import *\ny = 250\nvy = -12\nwhile y <= 250:\n    effacer()\n    cercle(200, y, 20, "red")\n    pause(0.03)\n    y = y + vy\n    vy = vy + 0.3' },
]

const NEUF = { idees: 0, surprises: 0, rebonds: 0, tentees: {}, mots: {}, idee: null, ideeEssayee: false, proposees: [] }

export class Carnet {
  #dernier = {} // dernier programme essayé, par mission
  #surpris = new Set() // missions où la dernière idée a donné une erreur
  jour = { idees: 0, surprises: 0, rebonds: 0, libres: 0, nouveaux: [], animations: [] }

  // `langue` : ses mots, son signe de commentaire et ses idées (src/langages.js). Python par défaut.
  constructor(total, langue = {}) {
    this.langue = { idees: IDEES, ...langue }
    this.total = Object.assign(total ?? {}, { ...structuredClone(NEUF), ...total })
  }

  collecter(code, depart = '') {
    const donnes = motsDe(depart, this.langue) // les mots fournis avec la mission ne comptent pas
    const nouveaux = [...motsDe(code, this.langue)].filter((m) => !donnes.has(m) && !this.total.mots[m])
    nouveaux.forEach((m) => { this.total.mots[m] = true })
    return nouveaux
  }

  regarder(idLecon) {
    if (!this.jour.animations.includes(idLecon)) this.jour.animations.push(idLecon)
  }

  // issue : 'marche', 'surprise' (erreur ou boucle infinie) ou 'arret' (bouton Stop).
  noter({ id, code, depart, issue, libre }) {
    if (code.trim() === depart.trim() || code === this.#dernier[id]) return
    this.#dernier[id] = code
    for (const c of [this.jour, this.total]) c.idees++
    if (libre) {
      this.jour.libres++
      this.total.ideeEssayee = true
    } else this.total.tentees[id] = true
    if (issue === 'surprise') {
      for (const c of [this.jour, this.total]) c.surprises++
      this.#surpris.add(id)
      return
    }
    this.jour.nouveaux.push(...this.collecter(code, depart))
    if (issue === 'marche' && this.#surpris.delete(id)) for (const c of [this.jour, this.total]) c.rebonds++
  }

  // La force du jour vient de la façon de chercher, jamais du nombre de réussites.
  pouvoir() {
    const { idees, surprises, rebonds, libres, nouveaux, animations } = this.jour
    if (!idees && !animations.length) return { nom: null, pourquoi: 'Même une petite visite compte. Tes programmes t’attendent ici.' }
    const forces = [
      [rebonds * 2, 'la persévérance', 'Quand un programme a résisté, tu as cherché une autre idée.'],
      [libres * 2, 'l’imagination', 'Tu as inventé tes propres programmes dans le bac à sable.'],
      [surprises, 'l’audace', 'Tu as osé essayer sans savoir ce qui allait se passer.'],
      [(nouveaux.length + animations.length) / 2, 'la curiosité', 'Tu as exploré des choses que tu ne connaissais pas.'],
    ]
    const [n, nom, pourquoi] = forces.reduce((a, b) => (b[0] > a[0] ? b : a))
    return n ? { nom, pourquoi } : { nom: 'l’expérimentation', pourquoi: 'Tu as essayé pour voir. C’est comme ça qu’on invente.' }
  }

  // Choisit l'expérience la plus avancée parmi celles que l'enfant peut faire et n'a pas encore vues.
  proposer() {
    const t = this.total
    const { idees: IDEES } = this.langue
    const possibles = IDEES.map((_, i) => i).filter((i) => IDEES[i].mots.every((m) => t.mots[m])).reverse()
    let i = possibles.find((i) => !t.proposees.includes(i))
    if (i === undefined) {
      t.proposees = []
      i = possibles.find((i) => IDEES[i].question !== t.idee) ?? possibles[0]
    }
    t.proposees.push(i)
    t.idee = IDEES[i].question
    t.ideeEssayee = false
  }
}
