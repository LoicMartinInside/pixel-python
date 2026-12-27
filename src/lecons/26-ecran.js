const ciel = ['r', 0, 0, 400, 300, '#87ceeb']
const herbe = ['r', 0, 220, 400, 80, 'green']
const soleil = ['c', 320, 60, 30, 'gold']
export default {
  id: 'ecran',
  titre: 'Peindre l’écran',
  resume: 'Coordonnées et formes',
  code: `from pixel import *

effacer("skyblue")
rectangle(0, 220, 400, 80, "green")
cercle(320, 60, 30, "gold")
ecrire("Bonjour", 40, 100)`,
  etapes: [
    { ligne: 1, texte: 'Le module <code>pixel</code> a été fabriqué pour toi : il commande l’écran, le clavier et le son. Il n’existe que dans cette application.',
      scene: { t: { type: 'toile', x: 430, y: 240, formes: [] } } },
    { texte: 'L’écran est une feuille de 400 sur 300 points. Chaque point a deux nombres : <code>x</code> va vers la droite, et <code>y</code> va <b>vers le bas</b>. Le point 0, 0 est en haut à gauche.',
      scene: { t: { axes: true } } },
    { ligne: 3, texte: '<code>effacer</code> remplit tout l’écran avec une couleur.', scene: { t: { formes: [ciel] } } },
    { ligne: 4, texte: '<code>rectangle(x, y, largeur, hauteur, couleur)</code> : on donne d’abord le coin en haut à gauche, puis la taille. Voici l’herbe.',
      scene: { t: { formes: [ciel, herbe] } } },
    { ligne: 5, texte: '<code>cercle(x, y, rayon, couleur)</code> : ici, <code>x</code> et <code>y</code> donnent le <b>centre</b>. Voici le soleil.',
      scene: { t: { formes: [ciel, herbe, soleil] } } },
    { ligne: 6, texte: '<code>ecrire(texte, x, y)</code> pose un texte où on veut.',
      scene: { t: { formes: [ciel, herbe, soleil, ['t', 40, 100, 'Bonjour']] } } },
    { texte: 'Les formes se posent l’une sur l’autre, comme de la peinture : la dernière dessinée est <b>devant</b>. L’ordre des lignes compte !', scene: {} },
  ],
  missions: [
    { titre: 'Le drapeau', ecran: true,
      consigne: 'Dessine le drapeau français sur <b>tout l’écran</b> : trois bandes verticales, <code>"blue"</code>, <code>"white"</code> et <code>"red"</code>. L’écran mesure 400 sur 300.',
      depart: 'from pixel import *\n\n',
      controle: `
r = essai()
exige(r.formes, "L'écran est vide. Utilise rectangle.")
for x, c, nom in [(50, "blue", "à gauche"), (200, "white", "au milieu"), (350, "red", "à droite")]:
    for y in (10, 150, 290):
        exige(r.couleur(x, y) == c, f"La bande {nom} doit être « {c} » sur toute la hauteur. Au point ({x}, {y}), je vois « {r.couleur(x, y)} ».")
largeurs = [sum(r.couleur(x, 150) == c for x in range(400)) for c in ("blue", "white", "red")]
exige(max(largeurs) - min(largeurs) <= 20, "Les trois bandes doivent avoir presque la même largeur.")`,
      indices: ['Chaque bande mesure environ 133 de large et 300 de haut.', 'La première commence à x = 0, la deuxième à 133, la troisième à 266.'],
      solution: 'from pixel import *\n\nrectangle(0, 0, 133, 300, "blue")\nrectangle(133, 0, 133, 300, "white")\nrectangle(266, 0, 134, 300, "red")' },
    { titre: 'La cible', ecran: true,
      consigne: 'Dessine une cible au centre de l’écran, au point (200, 150) : <b>5 cercles</b> de rayon 125, 100, 75, 50 et 25. Les couleurs alternent : <code>"red"</code>, <code>"white"</code>, <code>"red"</code>, <code>"white"</code>, <code>"red"</code>.',
      depart: 'from pixel import *\n\n',
      controle: `
r = essai()
exige(r.formes, "L'écran est vide. Utilise cercle.")
exige(any(a["t"] == "cercle" for a in r.formes), "Utilise cercle pour dessiner la cible.")
exige(r.couleur(200, 150) == "red", "Le centre de la cible doit être rouge. Les petits cercles sont peut-être cachés derrière les grands ?")
for d, c in [(37, "white"), (62, "red"), (87, "white"), (112, "red"), (135, "white")]:
    for x, y in [(200 + d, 150), (200 - d, 150), (200, 150 + d)]:
        exige(r.couleur(x, y) == c, f"À {d} points du centre, je devrais voir « {c} », mais je vois « {r.couleur(x, y)} ».")`,
      indices: ['Le dernier cercle dessiné est devant. Par lequel faut-il commencer ?', 'Dessine du plus grand au plus petit.', 'Tu peux écrire 5 lignes, ou essayer une boucle <code>for rayon in [125, 100, 75, 50, 25]:</code>'],
      solution: 'from pixel import *\n\ncouleur = "red"\nfor rayon in [125, 100, 75, 50, 25]:\n    cercle(200, 150, rayon, couleur)\n    if couleur == "red":\n        couleur = "white"\n    else:\n        couleur = "red"' },
    { titre: 'Énigme : le damier', ecran: true,
      consigne: 'Couvre l’écran avec un damier : des cases de <b>50 sur 50</b>, soit 8 colonnes et 6 lignes. Deux cases qui se touchent n’ont jamais la même couleur. Choisis tes deux couleurs !',
      depart: 'from pixel import *\n\n',
      controle: `
r = essai()
exige(r.formes, "L'écran est vide. Utilise rectangle.")
exige(compte("For") >= 2, "48 cases à la main, c'est long ! Utilise une boucle dans une boucle.")
g = [[r.couleur(c * 50 + 25, l * 50 + 25) for c in range(8)] for l in range(6)]
exige(len({x for ligne in g for x in ligne}) == 2, "Le damier doit avoir exactement deux couleurs.")
exige(all(r.couleur(c * 50 + dx, l * 50 + dy) == g[l][c] for l in range(6) for c in range(8) for dx in (3, 46) for dy in (3, 46)), "Chaque case doit mesurer 50 sur 50.")
exige(all(g[l][c] == g[0][0] if (l + c) % 2 == 0 else g[l][c] != g[0][0] for l in range(6) for c in range(8)), "Deux cases qui se touchent ont la même couleur. Regarde ligne + colonne : est-ce pair ou impair ?")`,
      indices: ['La case de la colonne <code>c</code> commence à <code>x = c * 50</code>. C’est pareil pour les lignes.', 'Calcule <code>ligne + colonne</code> pour quelques cases. Que remarques-tu ?', '<code>%</code> donne le reste d’une division : <code>n % 2 == 0</code> est vrai si <code>n</code> est pair.'],
      solution: 'from pixel import *\n\nfor ligne in range(6):\n    for colonne in range(8):\n        if (ligne + colonne) % 2 == 0:\n            couleur = "navy"\n        else:\n            couleur = "gold"\n        rectangle(colonne * 50, ligne * 50, 50, 50, couleur)' },
  ],
}
