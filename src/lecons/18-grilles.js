export default {
  id: 'grilles',
  titre: 'Une boucle dans une boucle',
  resume: 'Construire des grilles',
  code: `for ligne in range(3):
    for colonne in range(4):
        print("#", end="")
    print()`,
  etapes: [
    { texte: 'Les plateaux de jeu sont des grilles : des lignes et des colonnes. Pour les remplir, on met une boucle <b>dans</b> une autre.',
      scene: { g: { type: 'grille', x: 400, y: 230, rangs: 3, colonnes: 4, pleines: 0 } } },
    { ligne: 1, texte: 'La grande boucle commence la ligne 0.',
      scene: { g: { x: 540 }, l: { type: 'boite', x: 130, y: 130, nom: 'ligne', valeur: '0' } } },
    { ligne: 2, texte: 'La petite boucle démarre avec la colonne 0.',
      scene: { c: { type: 'boite', x: 130, y: 320, nom: 'colonne', valeur: '0' } } },
    { ligne: 3, texte: 'On pose un bloc. D’habitude, <code>print</code> va à la ligne après avoir écrit. Avec <code>end=""</code>, il <b>reste sur la même ligne</b>.',
      scene: { g: { pleines: 1 } } },
    { ligne: 3, texte: 'La petite boucle fait <b>tous</b> ses tours : colonnes 1, 2 et 3.',
      scene: { c: { valeur: '3' }, g: { pleines: 4 } } },
    { ligne: 4, texte: 'La première ligne est pleine. <code>print()</code> tout seul passe à la ligne suivante. Il est aligné avec le petit <code>for</code> : il n’est fait qu’une fois par ligne.',
      scene: {} },
    { ligne: 1, texte: 'La grande boucle passe à la ligne 1, et la petite boucle <b>recommence depuis zéro</b>.',
      scene: { l: { valeur: '1' }, c: { valeur: '0' }, g: { pleines: 5 } } },
    { texte: 'À la fin, 3 lignes de 4 blocs : 12 blocs posés avec seulement 4 lignes de programme !',
      scene: { l: { valeur: '2' }, c: { valeur: '3' }, g: { pleines: 12 } } },
  ],
  missions: [
    { titre: 'Le mur du château',
      consigne: 'Construis un mur de <b>4 lignes</b>, avec <b>6 blocs</b> <code>#</code> par ligne. Utilise deux boucles.',
      depart: '',
      controle: `
r = essai()
exige(r.lignes, "Rien ne s'affiche pour l'instant.")
exige(len(r.lignes) == 4, f"Il faut 4 lignes. J'en compte {len(r.lignes)}.")
exige(all(l.replace(" ", "") == "######" for l in r.lignes), "Chaque ligne doit avoir exactement 6 blocs #.")
exige(compte("For") >= 2, "Le mur est parfait ! Essaie maintenant avec une boucle dans une boucle.")`,
      indices: ['La grande boucle fait les lignes, la petite boucle fait les blocs.', 'Le <code>print()</code> qui passe à la ligne est dans la grande boucle, mais pas dans la petite.'],
      solution: 'for ligne in range(4):\n    for bloc in range(6):\n        print("#", end="")\n    print()' },
    { titre: 'Énigme : l’escalier d’étoiles',
      consigne: 'Dessine cet escalier de 5 marches. Combien d’étoiles y a-t-il à chaque ligne ?<pre>*\n**\n***\n****\n*****</pre>',
      depart: '',
      controle: `
r = essai()
exige(r.lignes, "Rien ne s'affiche pour l'instant.")
exige(len(r.lignes) == 5, f"Il faut 5 lignes. J'en compte {len(r.lignes)}.")
exige([l.replace(" ", "") for l in r.lignes] == ["*" * n for n in range(1, 6)], "La première ligne a 1 étoile, la deuxième en a 2... et la dernière en a 5.")
exige(compte("For") >= 1, "L'escalier est bon ! Essaie maintenant de le faire avec des boucles.")`,
      indices: ['Le nombre de tours de la petite boucle change à chaque ligne.', 'La petite boucle peut utiliser la variable de la grande : <code>range(ligne)</code>.', 'Pour commencer à 1 étoile : <code>for ligne in range(1, 6):</code>'],
      solution: 'for ligne in range(1, 6):\n    for etoile in range(ligne):\n        print("*", end="")\n    print()' },
    { titre: 'La fleur de carrés', tortue: true,
      consigne: 'Dessine <b>6 carrés</b> qui tournent autour du même point pour former une fleur. Après chaque carré, la tortue tourne un peu. Un tour complet fait 360 degrés.',
      depart: 'from turtle import *\n\n',
      controle: `
r = essai()
t = r.traits()
exige(t, "La tortue n'a rien dessiné.")
exige(compte("For") >= 2, "Utilise une boucle dans une boucle : une pour les carrés, une pour les côtés.")
exige(len(t) == 24, f"6 carrés de 4 côtés, ça fait 24 traits. J'en compte {len(t)}.")
l = r.longueurs()
exige(max(l) - min(l) <= 1, "Tous les côtés doivent avoir la même longueur.")
exige(all(abs(t[i]["x1"] - t[i + 3]["x2"]) < 1 and abs(t[i]["y1"] - t[i + 3]["y2"]) < 1 for i in range(0, 24, 4)), "Chaque carré doit se refermer : 4 fois avancer et tourner de 90 degrés.")
exige(len({round(t[i]["cap"]) % 360 for i in range(0, 24, 4)}) == 6, "Les carrés sont les uns sur les autres. Après chaque carré, tourne d'un angle : 360 divisé par 6.")
exige({round(t[i]["cap"] - t[0]["cap"]) % 60 for i in range(0, 24, 4)} == {0}, "Les carrés ne sont pas bien répartis. Quel angle faut-il pour faire un tour complet en 6 fois ?")`,
      indices: ['Commence par dessiner un seul carré avec une boucle.', 'Mets ce carré dans une grande boucle de 6 tours.', 'À la fin de la grande boucle, mais hors de la petite : <code>left(60)</code>'],
      solution: 'from turtle import *\n\nfor carre in range(6):\n    for cote in range(4):\n        forward(80)\n        left(90)\n    left(60)' },
  ],
}
