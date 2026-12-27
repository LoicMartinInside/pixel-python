export default {
  id: 'chiffres',
  titre: 'La danse des chiffres',
  resume: 'Passer du nombre au texte',
  code: `nombre = 472
texte = str(nombre)
print(len(texte))
total = 0
for c in texte:
    total += int(c)
print(total)`,
  etapes: [
    { ligne: 1, texte: 'Pour Python, 472 est <b>une seule</b> quantité. On ne peut pas demander sa première lettre : un nombre n’a pas de lettres !',
      scene: { n: { type: 'jeton', x: 130, y: 220, texte: '472', genre: 'nombre' } } },
    { ligne: 2, texte: 'La machine <code>str</code> transforme un nombre en texte. C’est l’inverse de <code>int</code>.',
      scene: { m: { type: 'machine', x: 330, y: 220, nom: 'str' }, n: { x: 330, y: 205, petit: true } } },
    { ligne: 2, texte: 'Voilà un texte de trois caractères : 4, 7 et 2.',
      scene: { n: null, t: { type: 'lettres', x: 610, y: 220, texte: '472' } } },
    { ligne: 3, texte: 'Un texte, on sait le découper ! <code>len</code> nous dit que 472 a 3 chiffres.',
      scene: { ecran: { type: 'ecran', x: 160, y: 100, lignes: ['3'], mini: true }, m: null } },
    { ligne: 4, texte: 'On veut additionner les chiffres. On prépare un total à 0.',
      scene: { b: { type: 'boite', x: 160, y: 330, nom: 'total', valeur: '0' } } },
    { ligne: 6, texte: '<code>c</code> est le texte "4". <code>int(c)</code> en refait un nombre, et <code>total += 4</code> veut dire « ajoute 4 à total ». C’est plus court que <code>total = total + 4</code>.',
      scene: { t: { actif: 0 }, b: { valeur: '4' } } },
    { ligne: 6, texte: 'On ajoute 7…', scene: { t: { actif: 1 }, b: { valeur: '11' } } },
    { ligne: 7, texte: '… puis 2. Le total est 13 !', scene: { t: { actif: 2 }, b: { valeur: '13' }, ecran: { lignes: ['3', '13'] } } },
  ],
  missions: [
    { titre: 'Le chiffre champion',
      consigne: 'Demande un nombre et affiche son <b>plus grand chiffre</b>. Avec 4729 : <samp>9</samp>. Avec 310 : <samp>3</samp>.',
      depart: 'nombre = input("Un nombre ? ")\n',
      controle: `
for n in ["4729", "310", "5", "12821", "6666"]:
    r = essai([n])
    exige(len(r.lignes) >= 2, "Affiche le plus grand chiffre après la question.")
    exige(max(n) in r.lignes[-1].split(), f"Le plus grand chiffre de {n} est {max(n)}. Ce n'est pas ce que je vois sur la dernière ligne.")`,
      indices: ['La réponse de <code>input</code> est déjà un texte : tu peux visiter ses caractères avec <code>for</code>.', 'Garde le meilleur dans une variable <code>champion</code>, qui commence à 0.', 'Si le chiffre visité est plus grand que le champion, il prend sa place. Pense à <code>int(c)</code>.'],
      solution: 'nombre = input("Un nombre ? ")\nchampion = 0\nfor c in nombre:\n    if int(c) > champion:\n        champion = int(c)\nprint(champion)' },
    { titre: 'Plouf et Splash',
      consigne: 'Compte de <b>1 à 15</b>, un nombre par ligne. Mais attention :<ul><li>dans la table de 3, affiche <samp>Plouf</samp> à la place</li><li>dans la table de 5, affiche <samp>Splash</samp></li><li>dans les deux tables, affiche <samp>Plouf Splash</samp></li></ul>',
      depart: '',
      controle: `
r = essai()
exige(compte("For", "While") >= 1, "Utilise une boucle pour compter.")
exige(len(r.lignes) == 15, f"Il faut 15 lignes, une par nombre. J'en compte {len(r.lignes)}.")
for n, l in enumerate(r.lignes, 1):
    but = "plouf splash" if n % 15 == 0 else "plouf" if n % 3 == 0 else "splash" if n % 5 == 0 else str(n)
    exige(simple(l).replace(" ", "") == but.replace(" ", ""), f"Pour {n}, il faut afficher « {but.title()} », mais je vois « {l} ».")`,
      indices: ['Un nombre est dans la table de 3 si <code>n % 3 == 0</code>.', 'Commence par le cas le plus rare : les deux tables à la fois. C’est quand <code>n % 15 == 0</code>.', 'Continue avec deux <code>elif</code>, puis <code>else</code> pour afficher le nombre.'],
      solution: 'for n in range(1, 16):\n    if n % 15 == 0:\n        print("Plouf Splash")\n    elif n % 3 == 0:\n        print("Plouf")\n    elif n % 5 == 0:\n        print("Splash")\n    else:\n        print(n)' },
    { titre: 'Énigme : les montagnes de nombres',
      consigne: 'Demande un nombre et affiche-le. Puis répète :<ul><li>s’il est <b>pair</b>, divise-le par 2</li><li>s’il est <b>impair</b>, multiplie-le par 3 et ajoute 1</li></ul>Affiche chaque nouveau nombre et arrête-toi à <b>1</b>. Avec 6 : 6, 3, 10, 5, 16, 8, 4, 2, 1.',
      depart: 'n = int(input("Nombre de départ ? "))\n',
      controle: `
exige(compte("While") >= 1, "On ne sait pas combien de tours il faudra : utilise une boucle while.")
for d in [6, 5, 7, 1]:
    r = essai([d])
    suite = [d]
    while suite[-1] != 1:
        x = suite[-1]
        suite.append(x // 2 if x % 2 == 0 else 3 * x + 1)
    exige(".0" not in r.texte, "Des nombres à virgule apparaissent. Utilise la division entière : //")
    vus = r.nombres()[1:]
    exige(vus == suite, f"En partant de {d}, je devrais lire {', '.join(map(str, suite))}. Je lis {', '.join(map(str, vus[:20])) or 'rien'}.")`,
      indices: ['La boucle continue tant que <code>n != 1</code>.', 'Affiche <code>n</code> une fois avant la boucle, puis après chaque changement.', 'Divise avec <code>//</code> pour garder un entier.'],
      solution: 'n = int(input("Nombre de départ ? "))\nprint(n)\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = n * 3 + 1\n    print(n)' },
  ],
}
