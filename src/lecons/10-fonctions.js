export default {
  id: 'fonctions',
  titre: 'Fabriquer ses machines',
  resume: 'Les fonctions',
  code: `def double(n):
    return n * 2

resultat = double(4)
print(resultat)
print(double(10))`,
  etapes: [
    { texte: 'Tu connais déjà <code>print</code> et <code>input</code>. Ce sont des <b>fonctions</b>. Tu peux aussi inventer les tiennes !',
      scene: { pixel: { type: 'robot', x: 130, y: 280 } } },
    { ligne: 1, texte: '<code>def</code> fabrique une machine. Celle-ci s’appelle <code>double</code>, et on lui donne une chose appelée <code>n</code>.',
      scene: { pixel: { bras: true }, m: { type: 'machine', x: 400, y: 250, nom: 'double' } } },
    { ligne: 2, texte: '<code>return</code> dit ce qui sort de la machine : ici, <code>n * 2</code>. Pour l’instant, la machine est prête, mais elle ne fait rien.',
      scene: { pixel: { bras: false } } },
    { ligne: 4, texte: 'On utilise la machine en écrivant son nom. On lui donne 4.',
      scene: { e: { type: 'jeton', x: 400, y: 70, texte: '4', genre: 'nombre' } } },
    { ligne: 1, texte: 'Le 4 entre. Dans la machine, il s’appelle <code>n</code>.', scene: { m: { marche: true }, e: { y: 235, petit: true } } },
    { ligne: 2, texte: 'La machine calcule 4 * 2, et le résultat sort.', scene: { e: null, m: { marche: false }, s: { type: 'jeton', x: 560, y: 250, texte: '8', genre: 'nombre' } } },
    { ligne: 4, texte: 'Le 8 est rangé dans <code>resultat</code>.', scene: { b: { type: 'boite', x: 690, y: 330, nom: 'resultat', valeur: '' }, s: { x: 690, y: 312, petit: true } } },
    { ligne: 5, texte: 'On l’affiche.', scene: { ecran: { type: 'ecran', x: 680, y: 110, lignes: ['8'], mini: true } } },
    { ligne: 6, texte: 'Et la machine peut resservir autant de fois qu’on veut, avec d’autres nombres !', scene: { pixel: { joie: true }, ecran: { lignes: ['8', '20'] } } },
  ],
  missions: [
    { titre: 'La machine à saluer',
      consigne: 'Complète la fonction <code>saluer</code> pour qu’elle affiche <samp>Salut</samp> suivi du prénom. Utilise-la ensuite pour saluer <b>deux personnes</b>.',
      depart: 'def saluer(prenom):\n    print("Salut")\n\nsaluer("Inès")\n',
      controle: `
r = essai()
exige(callable(r.variables.get("saluer")), "Je ne trouve pas la fonction saluer.")
exige(r.contient("salut inès") or compte("saluer") >= 2, "La fonction doit afficher aussi le prénom, pas seulement Salut.")
exige(compte("saluer") >= 2, "Utilise la fonction saluer deux fois, avec deux prénoms.")
exige(len(r.lignes) >= 2 and all(l.lower().startswith("salut ") for l in r.lignes), "Chaque ligne doit dire Salut, suivi du prénom.")
exige(len(set(r.lignes)) >= 2, "Salue deux personnes différentes.")`,
      indices: ['Dans la fonction, le prénom est dans la variable <code>prenom</code>.', '<code>print("Salut", prenom)</code>, puis ajoute une ligne <code>saluer("...")</code> à la fin.'],
      solution: 'def saluer(prenom):\n    print("Salut", prenom)\n\nsaluer("Inès")\nsaluer("Hugo")' },
    { titre: 'La machine à tripler',
      consigne: 'Fabrique une fonction <code>triple</code> qui <b>renvoie</b> le nombre multiplié par 3. Affiche ensuite <code>triple(5)</code>.',
      depart: '# Fabrique ta fonction ici\n\n\n# Puis utilise-la\n',
      controle: `
r = essai()
f = r.variables.get("triple")
exige(callable(f), "Je ne trouve pas de fonction « triple ». Commence par def triple(n):")
exige(compte("Return") >= 1, "Ta fonction doit renvoyer le résultat avec return.")
for n in [2, 7, 100]:
    exige(f(n) == n * 3, f"triple({n}) devrait donner {n * 3}, mais donne {f(n)}.")
exige(15 in r.nombres(), "La fonction marche ! Affiche maintenant triple(5).")`,
      indices: ['Elle ressemble beaucoup à la fonction <code>double</code> de l’animation.', '<code>def triple(n):</code> puis, décalé, <code>return n * 3</code>'],
      solution: 'def triple(n):\n    return n * 3\n\nprint(triple(5))' },
    { titre: 'La machine à carrés', tortue: true,
      consigne: 'La fonction <code>carre</code> dessine un carré. Fais-la dessiner à la bonne <code>taille</code>, puis dessine <b>3 carrés de tailles différentes</b>.',
      depart: 'from turtle import *\n\ndef carre(taille):\n    for cote in range(4):\n        forward(50)\n        left(90)\n\ncarre(40)\n',
      controle: `
r = essai()
l = r.longueurs()
exige(l, "La tortue n'a rien dessiné.")
exige(compte("carre") >= 3 or compte("For") >= 2, "Utilise la fonction carre trois fois, avec trois tailles.")
exige(len(l) % 4 == 0 and all(len(set(l[i:i+4])) == 1 for i in range(0, len(l), 4)), "Chaque carré doit avoir 4 côtés égaux.")
exige(len({l[i] for i in range(0, len(l), 4)}) >= 3, "Les carrés ont la même taille. Dans la fonction, forward doit utiliser la variable taille.")`,
      indices: ['Dans la fonction, remplace <code>forward(50)</code> par <code>forward(taille)</code>.', 'À la fin : <code>carre(40)</code>, <code>carre(80)</code>, <code>carre(120)</code>.'],
      solution: 'from turtle import *\n\ndef carre(taille):\n    for cote in range(4):\n        forward(taille)\n        left(90)\n\ncarre(40)\ncarre(80)\ncarre(120)' },
  ],
}
