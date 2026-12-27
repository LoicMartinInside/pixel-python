export default {
  id: 'questions',
  titre: 'Poser des questions',
  resume: 'La commande input',
  code: `nom = input("Ton nom ? ")
print("Salut", nom)`,
  etapes: [
    { texte: 'Jusqu’ici, l’ordinateur parlait tout seul. Avec <code>input</code>, il pose une question et <b>attend ta réponse</b>.',
      scene: { ecran: { type: 'ecran', x: 210, y: 170, lignes: [] }, enfant: { type: 'enfant', x: 640, y: 260 } } },
    { ligne: 1, texte: 'La question s’affiche. Le programme s’arrête et attend que tu écrives.',
      scene: { ecran: { lignes: ['Ton nom ? _'] } } },
    { ligne: 1, texte: 'Tu écris ta réponse au clavier, puis tu appuies sur Entrée.',
      scene: { rep: { type: 'jeton', x: 640, y: 110, texte: '"Zoé"', genre: 'texte' } } },
    { ligne: 1, texte: 'La réponse est rangée dans la boîte <code>nom</code>.',
      scene: { ecran: { lignes: ['Ton nom ? Zoé'] }, boite: { type: 'boite', x: 475, y: 330, nom: 'nom', valeur: '' }, rep: { x: 475, y: 312, petit: true } } },
    { ligne: 2, texte: 'Ensuite, le programme continue et peut utiliser ta réponse.',
      scene: { ecran: { lignes: ['Ton nom ? Zoé', 'Salut Zoé'] } } },
    { texte: 'Un secret important : la réponse de <code>input</code> est <b>toujours un texte</b>. Pour calculer avec, on la transforme en nombre avec <code>int(...)</code>.',
      scene: { enfant: null, boite: null, rep: null, t: { type: 'jeton', x: 460, y: 130, texte: '"10"', genre: 'texte' }, m: { type: 'machine', x: 600, y: 280, nom: 'int' } } },
    { texte: 'Le texte <code>"10"</code> entre dans <code>int</code>…',
      scene: { t: { x: 600, y: 270, petit: true } } },
    { texte: '… et le nombre <code>10</code> en sort. Avec lui, on peut calculer !',
      scene: { t: null, n: { type: 'jeton', x: 740, y: 280, texte: '10', genre: 'nombre' } } },
  ],
  missions: [
    { titre: 'Le robot poli',
      consigne: 'Demande à la personne son prénom, puis affiche <samp>Enchanté</samp> suivi de son prénom.',
      depart: 'prenom = input("Comment tu t\'appelles ? ")\n',
      controle: `
exige(compte("input") >= 1, "Il faut poser une question avec input.")
for p in ["Lina", "Tom"]:
    r = essai([p])
    exige(r.lignes and r.contient("enchanté"), "Je ne vois pas le mot « Enchanté » à l'écran.")
    exige(simple(p) in simple(r.lignes[-1]), f"Quand je réponds {p}, le robot doit dire : Enchanté {p}")`,
      indices: ['La réponse est déjà rangée dans la variable <code>prenom</code>.', 'Utilise une virgule : <code>print("Enchanté", prenom)</code>'],
      solution: 'prenom = input("Comment tu t\'appelles ? ")\nprint("Enchanté", prenom)' },
    { titre: 'La machine à histoires',
      consigne: 'Pose <b>deux questions</b> : un animal, puis un lieu. Affiche ensuite une phrase qui utilise les deux réponses. Exemple : <samp>Un dragon danse dans la cuisine</samp>',
      depart: 'animal = input("Un animal ? ")\n',
      controle: `
exige(compte("input") >= 2, "Il faut deux questions, donc deux input.")
for a, l in [("dragon", "cuisine"), ("poulpe", "piscine")]:
    r = essai([a, l])
    fin = simple(r.lignes[-1]) if r.lignes else ""
    exige(a in fin and l in fin, f"Avec les réponses « {a} » et « {l} », la dernière phrase doit contenir les deux mots.")`,
      indices: ['Crée une deuxième variable : <code>lieu = input("Un lieu ? ")</code>', '<code>print("Un", animal, "danse dans", lieu)</code>'],
      solution: 'animal = input("Un animal ? ")\nlieu = input("Un lieu ? ")\nprint("Un", animal, "danse dans", lieu)' },
    { titre: 'Voyage dans le futur',
      consigne: 'Demande son âge à la personne et affiche l’âge qu’elle aura <b>dans 10 ans</b>.',
      depart: 'age = input("Quel âge as-tu ? ")\n',
      controle: `
exige(compte("input") >= 1, "Il faut poser une question avec input.")
for a in [10, 37]:
    r = essai([a])
    exige(r.lignes and str(a + 10) in r.lignes[-1], f"Quand je réponds {a}, le programme doit afficher {a + 10}.")`,
      indices: ['La réponse est un texte. Transforme-la avec <code>int</code>.', '<code>age = int(input("Quel âge as-tu ? "))</code> et ensuite tu peux calculer <code>age + 10</code>.'],
      solution: 'age = int(input("Quel âge as-tu ? "))\nprint("Dans 10 ans tu auras", age + 10, "ans")' },
  ],
}
