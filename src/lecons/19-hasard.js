export default {
  id: 'hasard',
  titre: 'Le roi du hasard',
  resume: 'randint et choice',
  code: `from random import randint, choice

de = randint(1, 6)
print(de)
piece = choice(["pile", "face"])
print(piece)`,
  etapes: [
    { ligne: 1, texte: 'Le hasard rend les jeux amusants : on ne sait jamais ce qui va arriver. Cette ligne va chercher <b>deux outils</b>.',
      scene: { pixel: { type: 'robot', x: 130, y: 270 }, de: { type: 'de', x: 340, y: 240, texte: '?' } } },
    { ligne: 3, texte: '<code>randint(1, 6)</code> tire un nombre entre 1 et 6, <b>1 et 6 compris</b>. C’est un dé !',
      scene: { pixel: { bras: true }, de: { texte: '4', tourne: true } } },
    { ligne: 4, texte: 'Cette fois, c’est tombé sur 4. Au prochain lancement, ce sera peut-être autre chose.',
      scene: { pixel: { bras: false }, de: { tourne: false }, ecran: { type: 'ecran', x: 640, y: 110, lignes: ['4'], mini: true } } },
    { ligne: 5, texte: '<code>choice</code> pioche au hasard <b>dans une liste</b>. Ici, il y a deux possibilités.',
      scene: { de: null, a: { type: 'jeton', x: 350, y: 200, texte: '"pile"', genre: 'texte' }, b: { type: 'jeton', x: 350, y: 290, texte: '"face"', genre: 'texte' } } },
    { ligne: 5, texte: 'Il a pioché « face », qui est rangé dans la boîte <code>piece</code>.',
      scene: { a: { efface: true }, boite: { type: 'boite', x: 600, y: 340, nom: 'piece', valeur: '' }, b: { x: 600, y: 322, petit: true } } },
    { ligne: 6, texte: 'Relance plusieurs fois un programme avec du hasard : le résultat change. Pour vérifier tes missions, je truque un peu les dés !',
      scene: { pixel: { joie: true }, ecran: { lignes: ['4', 'face'] } } },
  ],
  missions: [
    { titre: 'Les deux dés',
      consigne: 'Lance <b>deux dés</b> à 6 faces et affiche leur <b>total</b>. Si les deux dés sont pareils, affiche aussi <samp>Double</samp>.',
      depart: 'from random import randint\n\n',
      controle: `
exige(compte("randint") >= 2, "Il faut lancer deux dés, donc utiliser randint deux fois.")
for a, b in [(3, 5), (6, 1), (4, 4), (1, 1)]:
    r = essai(hasard=[a, b])
    exige(a + b in r.nombres(), f"Quand les dés donnent {a} et {b}, le total {a + b} doit s'afficher.")
    if a == b:
        exige(r.contient("double"), f"Quand les dés donnent {a} et {b}, il faut afficher « Double ».")
    else:
        exige(not r.contient("double"), f"Quand les dés donnent {a} et {b}, il ne faut pas afficher « Double ».")`,
      indices: ['Range chaque dé dans sa propre variable.', 'Compare les deux variables avec <code>==</code>.'],
      solution: 'from random import randint\n\na = randint(1, 6)\nb = randint(1, 6)\nprint(a + b)\nif a == b:\n    print("Double")' },
    { titre: 'Pile ou face',
      consigne: 'Lance une pièce <b>10 fois</b> avec <code>choice(["pile", "face"])</code>. Compte les « pile » dans la variable <code>piles</code>, puis affiche-la à la fin.',
      depart: 'from random import choice\n\n',
      controle: `
exige(compte("choice") >= 1, "Utilise choice pour lancer la pièce.")
exige(compte("For", "While") >= 1, "Utilise une boucle pour lancer la pièce 10 fois.")
for tirages in [["pile", "face"] * 5, ["pile"] * 3 + ["face"] * 7, ["face"] * 9 + ["pile", "face"], ["face"] * 10 + ["pile"]]:
    r = essai(hasard=tirages)
    n = tirages[:10].count("pile")
    exige("piles" in r.variables, "Je ne trouve pas la variable « piles ».")
    exige(r.variables["piles"] == n, f"J'ai truqué la pièce pour avoir {n} fois pile en 10 lancers, mais la variable piles contient {r.variables['piles']}.")
    exige(r.nombres() and r.nombres()[-1] == n, "Affiche la variable piles à la fin.")`,
      indices: ['Le compteur commence à 0, avant la boucle.', 'Dans la boucle : lance la pièce, puis ajoute 1 au compteur si c’est <code>"pile"</code>.'],
      solution: 'from random import choice\n\npiles = 0\nfor lancer in range(10):\n    piece = choice(["pile", "face"])\n    if piece == "pile":\n        piles = piles + 1\nprint(piles)' },
    { titre: 'Pierre, feuille, ciseaux',
      consigne: 'Joue contre l’ordinateur ! Demande son choix au joueur : <code>pierre</code>, <code>feuille</code> ou <code>ciseaux</code>. L’ordinateur pioche au hasard. Affiche <samp>Égalité</samp>, <samp>Gagné</samp> ou <samp>Perdu</samp> pour le joueur.',
      depart: 'from random import choice\n\n',
      controle: `
exige(compte("choice") >= 1, "L'ordinateur doit piocher avec choice.")
exige(compte("input") >= 1, "Demande son choix au joueur avec input.")
bat = {"pierre": "ciseaux", "feuille": "pierre", "ciseaux": "feuille"}
for moi in bat:
    for ordi in bat:
        r = essai([moi], hasard=[ordi])
        texte = simple(r.texte).replace("egalité", "égalité").replace("egalite", "égalité")
        bon = "égalité" if moi == ordi else "gagné" if bat[moi] == ordi else "perdu"
        vus = [m for m in ("égalité", "gagné", "perdu") if m in texte]
        exige(vus == [bon], f"Le joueur choisit {moi} et l'ordinateur {ordi} : il faut afficher « {bon.capitalize()} », et seulement ça.")`,
      indices: ['Commence par le plus simple : l’égalité, quand les deux choix sont pareils.', 'Le joueur gagne dans trois cas. Par exemple : <code>joueur == "pierre" and ordi == "ciseaux"</code>', 'Écris un <code>elif</code> pour chaque cas gagnant, et garde <code>else</code> pour « Perdu ».'],
      solution: 'from random import choice\n\njoueur = input("Ton choix ? ")\nordi = choice(["pierre", "feuille", "ciseaux"])\nprint("Ordinateur :", ordi)\nif joueur == ordi:\n    print("Égalité")\nelif joueur == "pierre" and ordi == "ciseaux":\n    print("Gagné")\nelif joueur == "feuille" and ordi == "pierre":\n    print("Gagné")\nelif joueur == "ciseaux" and ordi == "feuille":\n    print("Gagné")\nelse:\n    print("Perdu")' },
  ],
}
