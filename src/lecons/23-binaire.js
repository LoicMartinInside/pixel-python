export default {
  id: 'binaire',
  titre: 'Zéros et uns',
  resume: 'Le langage secret des ordinateurs',
  code: `print(8 + 4 + 1)
code = "1101"
total = 0
for bit in code:
    total = total * 2 + int(bit)
print(total)
print(ord("A"))
print(chr(66))`,
  etapes: [
    { texte: 'La mémoire est faite de milliards d’interrupteurs minuscules. Chacun est <b>éteint</b>, 0, ou <b>allumé</b>, 1. On appelle ça un <b>bit</b>. L’ordinateur range tout comme ça !',
      scene: { a: { type: 'ampoules', x: 400, y: 170, bits: '0000' } } },
    { texte: 'Pour écrire un nombre, chaque ampoule a une <b>valeur</b>. En partant de la droite : 1, 2, 4, 8… On double à chaque fois.',
      scene: { a: { valeurs: true } } },
    { ligne: 1, texte: 'On additionne les ampoules allumées. Ici 8 + 4 + 1, donc <code>1101</code> veut dire <b>13</b>. C’est l’écriture <b>binaire</b>.',
      scene: { a: { bits: '1101' }, j: { type: 'jeton', x: 400, y: 350, texte: '8 + 4 + 1 = 13', genre: 'nombre' } } },
    { ligne: 5, texte: 'Python peut calculer sans connaître les valeurs. On lit de gauche à droite : à chaque bit, on <b>double</b> le total, puis on ajoute le bit. Premier bit : 0 × 2 + 1 = 1.',
      scene: { j: null, a: { actif: 0 }, b: { type: 'boite', x: 400, y: 365, nom: 'total', valeur: '1' } } },
    { ligne: 5, texte: 'Deuxième bit : 1 × 2 + 1 = 3.', scene: { a: { actif: 1 }, b: { valeur: '3' } } },
    { ligne: 5, texte: 'Troisième bit : 3 × 2 + 0 = 6.', scene: { a: { actif: 2 }, b: { valeur: '6' } } },
    { ligne: 5, texte: 'Dernier bit : 6 × 2 + 1 = <b>13</b>. On retrouve le bon nombre !', scene: { a: { actif: 3 }, b: { valeur: '13' } } },
    { ligne: 7, texte: 'Et les lettres ? Chacune a un <b>numéro</b>. <code>ord("A")</code> donne 65 : la mémoire garde donc 65, en binaire.',
      scene: { a: null, b: null, l: { type: 'lettres', x: 220, y: 200, texte: 'A' }, n: { type: 'jeton', x: 400, y: 200, texte: '65', genre: 'nombre' }, z: { type: 'jeton', x: 600, y: 200, texte: '01000001', genre: 'texte' } } },
    { ligne: 8, texte: '<code>chr</code> fait le chemin inverse : la lettre numéro 66 est B. Maintenant, tu peux lire dans la mémoire !',
      scene: { l: { texte: 'B' }, n: { texte: '66' }, z: { texte: '01000010' } } },
  ],
  missions: [
    { titre: 'Les quatre ampoules',
      consigne: 'Demande un code de <b>4 bits</b>, comme <code>1101</code>, et affiche le nombre caché dedans. Les ampoules valent 8, 4, 2 et 1. Avec 1101 : <samp>13</samp>.',
      depart: 'code = input("Le code ? ")\n',
      controle: `
for c in ["1101", "0001", "1000", "0110", "1111", "0000"]:
    r = essai([c])
    but = sum(v for v, b in zip((8, 4, 2, 1), c) if b == "1")
    exige(len(r.lignes) >= 2, "Affiche le nombre après la question.")
    exige(str(but) in r.lignes[-1].replace(".", " ").split(), f"Le code {c} cache le nombre {but}. Je lis : « {r.lignes[-1]} ».")`,
      indices: ['Tu as le choix ! Première idée : regarder chaque ampoule. <code>if code[0] == "1":</code>, on ajoute 8 au total.', 'Deuxième idée, plus courte : la boucle de l’animation, qui double le total à chaque bit.'],
      solution: 'code = input("Le code ? ")\ntotal = 0\nfor bit in code:\n    total = total * 2 + int(bit)\nprint(total)' },
    { titre: 'Parler en binaire',
      consigne: 'Dans l’autre sens ! Demande un nombre plus grand que 0 et affiche-le en <b>binaire</b>. La recette :<ul><li>le reste de la division par 2 donne le bit <b>de droite</b></li><li>on divise le nombre par 2, avec <code>//</code></li><li>on recommence jusqu’à 0, en posant chaque nouveau bit <b>à gauche</b></li></ul>Avec 13 : <samp>1101</samp>.',
      depart: 'nombre = int(input("Un nombre ? "))\n',
      controle: `
exige(compte("bin", "format") == 0, "Python sait le faire tout seul, bien vu ! Mais ici, construis les bits toi-même.")
for n in [13, 1, 2, 8, 100, 255]:
    r = essai([n])
    but = f"{n:b}"
    exige(len(r.lignes) >= 2, "Affiche le nombre en binaire après la question.")
    vu = r.lignes[-1].split()[-1].lstrip("0")
    exige(vu != but[::-1].lstrip("0") or vu == but, f"Les bits de {n} sont à l'envers : pose chaque nouveau bit à gauche des autres.")
    exige(vu == but, f"{n} s'écrit {but} en binaire. Je lis : « {r.lignes[-1]} ».")`,
      indices: ['Pars d’un texte vide : <code>bits = ""</code>. La boucle continue tant que <code>nombre > 0</code>.', 'Le bit de droite est <code>nombre % 2</code>. Transforme-le en texte avec <code>str</code>.', 'Pour coller à gauche : <code>bits = str(nombre % 2) + bits</code>'],
      solution: 'nombre = int(input("Un nombre ? "))\nbits = ""\nwhile nombre > 0:\n    bits = str(nombre % 2) + bits\n    nombre = nombre // 2\nprint(bits)' },
    { titre: 'Énigme : le message du robot',
      consigne: 'Un robot a envoyé ce message. Chaque groupe de 8 bits est le <b>numéro d’une lettre</b>. Décode-le et affiche le mot, d’un seul morceau.',
      depart: 'message = ["01010000", "01001001", "01011000", "01000101", "01001100"]\n',
      controle: `
exige("01010000" in code and "01001100" in code, "Garde le message du robot tel quel.")
r = essai()
exige(r.lignes, "Rien ne s'affiche pour l'instant.")
exige("P I X E L" not in r.texte and [l for l in r.lignes] != list("PIXEL"), "Tu as trouvé les lettres ! Colle-les dans un seul texte avant de l'afficher.")
exige("PIXEL" in r.texte, "Ce n'est pas le bon mot. Transforme chaque groupe en nombre, puis en lettre avec chr.")
r = essai(programme=code.replace("01010000", "01001101").replace("01001100", "01010011"))
exige("MIXES" in r.texte, "Le mot est bon ! Mais laisse ton programme le décoder : avec un autre message, il ne marche plus.")`,
      indices: ['Il faut deux boucles : une pour les groupes, et dedans, une pour les bits.', 'La boucle des bits est la même que dans la première mission. Remets <code>total</code> à 0 pour chaque groupe.', 'Ajoute la lettre au mot : <code>mot = mot + chr(total)</code>'],
      solution: 'message = ["01010000", "01001001", "01011000", "01000101", "01001100"]\nmot = ""\nfor groupe in message:\n    total = 0\n    for bit in groupe:\n        total = total * 2 + int(bit)\n    mot = mot + chr(total)\nprint(mot)' },
  ],
}
