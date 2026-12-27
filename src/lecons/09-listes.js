const w = (valeur, i, x) => ({ type: 'wagon', x, y: 270, valeur, numero: i })
export default {
  id: 'listes',
  titre: 'Le train des listes',
  resume: 'Ranger plusieurs choses',
  code: `train = ["lion", "singe"]
print(train[0])
train.append("zèbre")
for animal in train:
    print(animal)`,
  etapes: [
    { texte: 'Une variable garde une seule chose. Une <b>liste</b> en garde plusieurs, comme un train avec des wagons.',
      scene: { loco: { type: 'loco', x: 110, y: 270 } } },
    { ligne: 1, texte: 'Les crochets <code>[ ]</code> fabriquent la liste. Chaque wagon porte un numéro, et on commence à <b>0</b>.',
      scene: { a: w('lion', 0, 260), b: w('singe', 1, 410) } },
    { ligne: 2, texte: '<code>train[0]</code> regarde dans le wagon numéro 0. Il y trouve le lion.',
      scene: { a: { actif: true }, ecran: { type: 'ecran', x: 660, y: 95, lignes: ['lion'], mini: true } } },
    { ligne: 3, texte: '<code>append</code> accroche un nouveau wagon à la fin.',
      scene: { a: { actif: false }, c: w('zèbre', 2, 560) } },
    { ligne: 4, texte: 'Avec <code>for</code>, on visite tous les wagons l’un après l’autre.', scene: { a: { actif: true } } },
    { ligne: 5, texte: 'Le lion…', scene: { ecran: { lignes: ['lion', 'lion'] } } },
    { ligne: 5, texte: '… le singe…', scene: { a: { actif: false }, b: { actif: true }, ecran: { lignes: ['lion', 'lion', 'singe'] } } },
    { ligne: 5, texte: '… et le zèbre. Tout le monde est là !', scene: { b: { actif: false }, c: { actif: true }, ecran: { lignes: ['lion', 'lion', 'singe', 'zèbre'] } } },
  ],
  missions: [
    { titre: 'Le sac à dos',
      consigne: 'Crée une liste <code>sac</code> avec <b>au moins 3 objets</b>, puis affiche seulement <b>le premier</b>.',
      depart: 'sac = ["corde"]\n',
      controle: `
r = essai()
s = r.variables.get("sac")
exige(isinstance(s, list), "La variable sac doit être une liste, avec des crochets [ ].")
exige(len(s) >= 3, f"Ton sac contient {len(s)} objet(s). Il en faut au moins 3.")
exige(r.texte.strip(), "Affiche le premier objet avec print.")
exige(simple(r.texte) == simple(s[0]), "Il faut afficher seulement le premier objet. C'est celui qui porte le numéro 0.")`,
      indices: ['Les objets sont séparés par des virgules : <code>["corde", "lampe", "carte"]</code>', 'Le premier objet est <code>sac[0]</code>.'],
      solution: 'sac = ["corde", "lampe", "carte"]\nprint(sac[0])' },
    { titre: 'Les invités',
      consigne: 'Ajoute <code>"Nour"</code> à la liste avec <code>append</code>, puis dis bonjour à <b>chaque invité</b> avec une boucle : <samp>Bonjour Léo</samp>…',
      depart: 'invites = ["Léo", "Mia", "Sacha"]\n\n# Ajoute Nour\n\n# Dis bonjour à tout le monde\n',
      controle: `
r = essai()
l = r.variables.get("invites")
exige(isinstance(l, list) and "Nour" in l, "Nour n'est pas dans la liste. Utilise invites.append(...)")
exige(compte("For") >= 1, "Utilise une boucle for pour dire bonjour.")
for p in ["Léo", "Mia", "Sacha", "Nour"]:
    exige(r.contient("bonjour " + p), f"Il manque « Bonjour {p} » à l'écran.")
exige(len(r.lignes) == 4, f"Il faut 4 lignes, une par invité. J'en compte {len(r.lignes)}.")`,
      indices: ['<code>invites.append("Nour")</code>', '<code>for nom in invites:</code> puis, décalé en dessous, <code>print("Bonjour", nom)</code>'],
      solution: 'invites = ["Léo", "Mia", "Sacha"]\ninvites.append("Nour")\nfor nom in invites:\n    print("Bonjour", nom)' },
    { titre: 'Le total des points',
      consigne: 'Voici tes points à chaque partie. Additionne-les avec une boucle dans la variable <code>total</code>, puis affiche-la.',
      depart: 'points = [12, 7, 30, 1]\ntotal = 0\n\n',
      controle: `
r = essai()
exige(r.variables.get("total") == sum(r.variables.get("points", [])), "La variable total n'a pas la bonne valeur. Ajoute chaque nombre de la liste au total.")
exige(compte("For") >= 1, "Le total est bon ! Essaie maintenant de le calculer avec une boucle for.")
exige(r.nombres() and r.nombres()[-1] == r.variables["total"], "Affiche la variable total à la fin.")`,
      indices: ['<code>for p in points:</code> visite chaque nombre.', 'Dans la boucle : <code>total = total + p</code>. Le <code>print</code> vient après, sans décalage.'],
      solution: 'points = [12, 7, 30, 1]\ntotal = 0\nfor p in points:\n    total = total + p\nprint(total)' },
  ],
}
