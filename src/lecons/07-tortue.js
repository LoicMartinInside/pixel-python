const T = { type: 'tortue' }
const trait = (x1, y1, x2, y2) => ({ type: 'trait', x: x1, y: y1, dx: x2 - x1, dy: y2 - y1 })
export default {
  id: 'tortue',
  titre: 'La tortue qui dessine',
  resume: 'Dessiner avec turtle',
  code: `from turtle import *

for cote in range(4):
    forward(100)
    left(90)`,
  etapes: [
    { texte: 'Cette tortue tient un crayon. Quand elle avance, elle laisse un trait derrière elle.',
      scene: { t: { ...T, x: 290, y: 340, cap: 0 } } },
    { ligne: 1, texte: 'Cette ligne va chercher les commandes de la tortue. En anglais, tortue se dit <i>turtle</i>.', scene: {} },
    { ligne: 4, texte: '<code>forward(100)</code> : la tortue avance de 100 pas.',
      scene: { t: { x: 510, y: 340 }, a: trait(290, 340, 510, 340) } },
    { ligne: 5, texte: '<code>left(90)</code> : elle tourne à gauche de 90 degrés, comme le coin d’une feuille. Elle ne bouge pas de place.',
      scene: { t: { cap: 90 } } },
    { ligne: 4, texte: 'Deuxième tour de boucle : elle avance encore…', scene: { t: { x: 510, y: 120 }, b: trait(510, 340, 510, 120) } },
    { ligne: 5, texte: '… et tourne encore.', scene: { t: { cap: 180 } } },
    { ligne: 4, texte: 'Troisième côté.', scene: { t: { x: 290, y: 120 }, c: trait(510, 120, 290, 120) } },
    { ligne: 5, texte: 'On tourne.', scene: { t: { cap: 270 } } },
    { ligne: 4, texte: 'Quatrième côté : le carré est fermé !', scene: { t: { x: 290, y: 340 }, d: trait(290, 120, 290, 340) } },
    { ligne: 5, texte: 'Un dernier virage, et la tortue est revenue comme au départ. Pour un tour complet, on tourne de <b>360 degrés</b> : 4 fois 90.', scene: { t: { cap: 360 } } },
  ],
  missions: [
    { titre: 'Un escalier', tortue: true,
      consigne: 'Dessine un escalier de <b>3 marches</b>. Pour chaque marche : avance, tourne à gauche, avance, tourne à droite.',
      depart: 'from turtle import *\n\nforward(50)\nleft(90)\nforward(50)\nright(90)\n',
      controle: `
r = essai()
t = r.traits()
exige(len(t) >= 6, f"Il faut 6 traits pour 3 marches. J'en compte {len(t)}.")
exige(len(t) == 6, f"Il y a trop de traits : {len(t)} au lieu de 6.")
exige(all((round(a["cap"]) % 360) == (0 if i % 2 == 0 else 90) for i, a in enumerate(t)), "Les marches ne sont pas droites. Il faut tourner de 90 degrés, une fois à gauche, une fois à droite.")`,
      indices: ['Le programme dessine déjà une marche. Il faut la répéter.', 'Mets <code>for marche in range(3):</code> avant les 4 lignes, puis décale-les avec la touche Tab.'],
      solution: 'from turtle import *\n\nfor marche in range(3):\n    forward(50)\n    left(90)\n    forward(50)\n    right(90)' },
    { titre: 'Le triangle', tortue: true,
      consigne: 'Dessine un triangle avec 3 côtés de la même longueur. Pour un tour complet, la tortue tourne de 360 degrés en 3 fois.',
      depart: 'from turtle import *\n\ncolor("green")\nfor cote in range(3):\n    forward(120)\n    left(90)\n',
      controle: `
r = essai()
exige(r.traits(), "La tortue n'a rien dessiné.")
exige(r.ferme(), "Le triangle n'est pas fermé. La tortue doit revenir à son point de départ : change l'angle.")
exige(r.sommets() == 3, f"Un triangle a 3 coins. Ton dessin en a {r.sommets()}.")
l = r.longueurs()
exige(max(l) - min(l) <= 1, "Les trois côtés doivent avoir la même longueur.")`,
      indices: ['Combien font 360 divisé par 3 ?', 'Remplace 90 par <code>120</code>.'],
      solution: 'from turtle import *\n\ncolor("green")\nfor cote in range(3):\n    forward(120)\n    left(120)' },
    { titre: 'L’étoile', tortue: true,
      consigne: 'Dessine une <b>étoile à 5 branches</b> avec une boucle. L’angle secret est <b>144</b> degrés. Choisis ta couleur : <code>"red"</code>, <code>"blue"</code>, <code>"orange"</code>, <code>"purple"</code>…',
      depart: 'from turtle import *\n\ncolor("orange")\npensize(4)\n',
      controle: `
r = essai()
exige(r.traits(), "La tortue n'a rien dessiné.")
exige(compte("For") >= 1, "Utilise une boucle for.")
exige(r.ferme() and r.sommets() == 5, "Ce n'est pas encore une étoile fermée à 5 pointes. Il faut 5 traits, avec un virage de 144 degrés après chacun.")
exige(len({round(a["cap"]) % 72 for a in r.traits()}) == 1 and compte("Constant") and "144" in code, "Tourne de 144 degrés à chaque pointe.")`,
      indices: ['La boucle fait 5 tours : <code>for pointe in range(5):</code>', 'Dans la boucle : <code>forward(150)</code>, puis <code>right(144)</code>.'],
      solution: 'from turtle import *\n\ncolor("orange")\npensize(4)\nfor pointe in range(5):\n    forward(150)\n    right(144)' },
  ],
}
