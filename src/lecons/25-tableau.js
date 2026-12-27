const SCORES = 'Zoé;120\nTom;90\nLina;150\nHugo;75\nInès;105\n'
export default {
  id: 'tableau',
  titre: 'Le tableau des champions',
  resume: 'Ranger des informations en lignes',
  code: `ligne = "Zoé;120"
morceaux = ligne.split(";")
print(morceaux[0])
score = int(morceaux[1])
print(";".join(morceaux))
scores = [[90, "Tom"], [120, "Zoé"]]
scores.sort(reverse=True)
print(scores[0])`,
  etapes: [
    { texte: 'Dans un jeu, on garde un <b>nom</b> et un <b>score</b> pour chaque joueur. On écrit donc une ligne par joueur, avec un point-virgule entre les deux.',
      scene: { f: { type: 'fichier', x: 400, y: 220, nom: 'scores.txt', lignes: ['Zoé;120', 'Tom;90'] } } },
    { ligne: 1, texte: 'Quand on lit une ligne, on obtient un seul texte. Comment séparer le nom du score ?',
      scene: { f: null, l: { type: 'lettres', x: 400, y: 120, texte: 'Zoé;120' } } },
    { ligne: 2, texte: '<code>split(";")</code> coupe le texte à chaque point-virgule, et donne une <b>liste</b> de morceaux.',
      scene: { l: { actif: 3 }, m: { type: 'liste', x: 300, y: 290, valeurs: ['Zoé', '120'] } } },
    { ligne: 4, texte: 'Le premier morceau est le nom. Le deuxième est le score, mais c’est encore un <b>texte</b> : on le transforme avec <code>int</code>.',
      scene: { l: { actif: null, zone: [4, 7] } } },
    { ligne: 5, texte: '<code>join</code> est le contraire de <code>split</code> : il recolle les morceaux avec un point-virgule entre eux.',
      scene: { l: { zone: null } } },
    { ligne: 6, texte: 'Pour faire un classement, on range chaque joueur dans une petite liste, avec le <b>score en premier</b>.',
      scene: { l: null, m: { x: 300, y: 130, valeurs: ['90', 'Tom'] }, n: { type: 'liste', x: 300, y: 250, valeurs: ['120', 'Zoé'] } } },
    { ligne: 7, texte: '<code>sort</code> trie la liste en regardant d’abord le premier élément. Avec <code>reverse=True</code>, le plus grand passe devant.',
      scene: { m: { y: 250 }, n: { y: 130 } } },
    { ligne: 8, texte: 'La première place est à <code>scores[0]</code> : Zoé, avec 120 points !',
      scene: { m: null, n: { y: 330 }, pixel: { type: 'robot', x: 400, y: 170, joie: true } } },
  ],
  missions: [
    { titre: 'Lire les scores', fichiers: { 'scores.txt': SCORES },
      consigne: 'Le fichier <code>scores.txt</code> contient une ligne par joueur, comme <code>Zoé;120</code>. Affiche pour chacun une phrase : <samp>Zoé a 120 points</samp>.',
      depart: 'with open("scores.txt") as f:\n    for ligne in f:\n        print(ligne.strip())\n',
      controle: `
for t in [[("Zoé", 120), ("Tom", 90), ("Lina", 150)], [("Max", 7), ("Eva", 2000)]]:
    r = essai(fichiers={"scores.txt": "".join(f"{n};{s}\\n" for n, s in t)})
    exige(len(r.lignes) == len(t), f"Il y a {len(t)} joueurs dans le fichier, mais je vois {len(r.lignes)} lignes à l'écran.")
    for (n, s), l in zip(t, r.lignes):
        exige(";" not in l, "Il reste un point-virgule. Coupe la ligne avec split.")
        exige(simple(l).rstrip(".! ") == f"{n} a {s} points".lower(), f"Je devrais lire « {n} a {s} points », mais je lis « {l} ».")`,
      indices: ['Range les morceaux : <code>morceaux = ligne.strip().split(";")</code>', 'Le nom est dans <code>morceaux[0]</code> et le score dans <code>morceaux[1]</code>.'],
      solution: 'with open("scores.txt") as f:\n    for ligne in f:\n        morceaux = ligne.strip().split(";")\n        print(morceaux[0], "a", morceaux[1], "points")' },
    { titre: 'Un nouveau joueur', fichiers: { 'scores.txt': SCORES },
      consigne: 'Demande un <b>nom</b>, puis un <b>score</b>, et ajoute ce joueur à la fin de <code>scores.txt</code>, sous la forme <code>nom;score</code>. Relis ensuite le fichier et affiche <b>combien de joueurs</b> il contient.',
      depart: 'nom = input("Nom ? ")\nscore = input("Score ? ")\n',
      controle: `
for avant, n, s in [(["Zoé;120", "Tom;90"], "Lina", 150), (["Max;7"], "Eva", 30), ([], "Léo", 5)]:
    r = essai([n, s], fichiers={"scores.txt": "".join(l + "\\n" for l in avant)})
    t = r.fichiers.get("scores.txt", "")
    vues = [l.strip() for l in t.splitlines() if l.strip()]
    exige(vues[:len(avant)] == avant, "Les anciens joueurs ont disparu ou changé ! Ouvre le fichier pour ajouter à la fin.")
    exige(f"{n};{s}" in vues, f"La ligne « {n};{s} » devrait être dans le fichier. Je lis : « {' / '.join(vues) or 'rien'} ».")
    exige(vues == avant + [f"{n};{s}"], "Il doit y avoir une ligne en plus, et une seule.")
    exige(t.endswith("\\n"), "Passe à la ligne après le score avec \\\\n, sinon le prochain joueur sera collé.")
    exige(len(r.lignes) >= 3, "Affiche le nombre de joueurs à la fin.")
    exige(str(len(vues)) in r.lignes[-1].replace(".", " ").split(), f"Le fichier contient maintenant {len(vues)} joueur(s), mais je lis « {r.lignes[-1]} ».")`,
      indices: ['Ouvre le fichier avec <code>"a"</code> et écris <code>nom + ";" + score + "\\n"</code>.', 'Après ce bloc, rouvre le fichier pour le lire, et compte les lignes avec une boucle.'],
      solution: 'nom = input("Nom ? ")\nscore = input("Score ? ")\nwith open("scores.txt", "a") as f:\n    f.write(nom + ";" + score + "\\n")\n\njoueurs = 0\nwith open("scores.txt") as f:\n    for ligne in f:\n        joueurs = joueurs + 1\nprint("Joueurs :", joueurs)' },
    { titre: 'Énigme : le podium', fichiers: { 'scores.txt': SCORES },
      consigne: 'Affiche les <b>3 meilleurs</b> joueurs de <code>scores.txt</code>, du premier au troisième, avec leur place : <samp>1 Lina 150</samp>. Attention, 90 est plus petit que 120… sauf si ce sont des textes !',
      depart: 'scores = []\n',
      controle: `
for t in [[("Zoé", 120), ("Tom", 90), ("Lina", 150), ("Hugo", 75), ("Inès", 105)], [("Ali", 9), ("Bea", 1000), ("Cléo", 80), ("Dan", 200)]]:
    r = essai(fichiers={"scores.txt": "".join(f"{n};{s}\\n" for n, s in t)})
    but = sorted(t, key=lambda j: -j[1])[:3]
    exige(len(r.lignes) == 3, f"Il faut exactement 3 lignes, une par marche du podium. J'en vois {len(r.lignes)}.")
    for i, ((n, s), l) in enumerate(zip(but, r.lignes), 1):
        exige(n in l, f"La place {i} revient à {n}, avec {s} points. Je lis « {l} ». As-tu transformé les scores en nombres avant de trier ?")
        exige(str(s) in l and l.startswith(str(i)), f"La ligne {i} devrait être « {i} {n} {s} », mais je lis « {l} ».")`,
      indices: ['Lis le fichier, et ajoute chaque joueur : <code>scores.append([int(morceaux[1]), morceaux[0]])</code>', 'Après la lecture, trie avec <code>scores.sort(reverse=True)</code>.', 'Une boucle <code>for i in range(3):</code> suffit. La place est <code>i + 1</code>, le score <code>scores[i][0]</code> et le nom <code>scores[i][1]</code>.'],
      solution: 'scores = []\nwith open("scores.txt") as f:\n    for ligne in f:\n        morceaux = ligne.strip().split(";")\n        scores.append([int(morceaux[1]), morceaux[0]])\nscores.sort(reverse=True)\nfor i in range(3):\n    print(i + 1, scores[i][1], scores[i][0])' },
  ],
}
