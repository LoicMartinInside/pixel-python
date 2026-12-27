const mot = (x, y, props) => ({ type: 'lettres', x, y, ...props })
export default {
  id: 'textes',
  titre: 'Les lettres sous la loupe',
  resume: 'Découper et transformer un texte',
  code: `mot = "robot"
print(mot[0])
print(len(mot))
print(mot.upper())
for lettre in mot:
    print(lettre)`,
  etapes: [
    { ligne: 1, texte: 'Pour Python, un texte est une rangée de lettres. Chaque lettre a un numéro, et on commence à <b>0</b>, comme pour les listes.',
      scene: { m: mot(400, 290, { texte: 'robot', numeros: true }) } },
    { ligne: 2, texte: '<code>mot[0]</code> prend la lettre numéro 0 : c’est le <code>r</code>.',
      scene: { m: { actif: 0 }, ecran: { type: 'ecran', x: 640, y: 110, lignes: ['r'], mini: true } } },
    { ligne: 3, texte: '<code>len(mot)</code> compte les lettres. Il y en a 5, numérotées de 0 à 4.',
      scene: { m: { actif: null }, ecran: { lignes: ['r', '5'] } } },
    { ligne: 4, texte: '<code>mot.upper()</code> donne le mot en majuscules. Pour les minuscules, c’est <code>mot.lower()</code>. La variable <code>mot</code>, elle, ne change pas.',
      scene: { ecran: { lignes: ['r', '5', 'ROBOT'] } } },
    { ligne: 5, texte: 'Une boucle <code>for</code> peut visiter les lettres une par une. D’abord le r…',
      scene: { m: { actif: 0 }, ecran: { lignes: ['r'] } } },
    { ligne: 6, texte: '… puis le o, et ainsi de suite jusqu’à la dernière lettre.',
      scene: { m: { actif: 1 }, ecran: { lignes: ['r', 'o'] } } },
    { texte: 'Avec <code>+</code>, on colle des textes : <code>"ro" + "b"</code> donne <code>"rob"</code>. On peut donc construire un mot lettre après lettre. Pratique pour les messages secrets !',
      scene: { m: null, ecran: null, a: { type: 'jeton', x: 230, y: 220, texte: '"ro"', genre: 'texte' }, p: { type: 'jeton', x: 340, y: 220, texte: '+', genre: 'signe' }, b: { type: 'jeton', x: 440, y: 220, texte: '"b"', genre: 'texte' }, r: { type: 'jeton', x: 590, y: 220, texte: '"rob"', genre: 'texte' } } },
  ],
  missions: [
    { titre: 'La fiche du joueur',
      consigne: 'Demande son prénom au joueur. Affiche ensuite <b>la première lettre</b>, puis sur la ligne suivante <b>le nombre de lettres</b>. Avec Lina : <samp>L</samp> puis <samp>4</samp>.',
      depart: 'prenom = input("Ton prénom ? ")\n',
      controle: `
for p in ["Lina", "Tom", "Aurélie"]:
    r = essai([p])
    exige(len(r.lignes) >= 3, "Après la question, il faut deux lignes : la première lettre, puis le nombre de lettres.")
    exige(r.lignes[-2].split()[-1] == p[0], f"Avec {p}, je devrais voir la lettre {p[0]} sur l'avant-dernière ligne.")
    exige(r.lignes[-1].split()[-1] == str(len(p)), f"Avec {p}, la dernière ligne devrait donner {len(p)}.")`,
      indices: ['La première lettre porte le numéro 0.', '<code>prenom[0]</code> donne la lettre, <code>len(prenom)</code> donne le nombre de lettres.'],
      solution: 'prenom = input("Ton prénom ? ")\nprint(prenom[0])\nprint(len(prenom))' },
    { titre: 'Le détecteur de A',
      consigne: 'Demande un mot, puis affiche <b>combien de fois</b> il contient la lettre <code>a</code>. Avec <code>banane</code>, la réponse est <samp>2</samp>.',
      depart: 'mot = input("Un mot ? ")\n',
      controle: `
for m in ["banane", "kiwi", "abracadabra"]:
    r = essai([m])
    n = m.count("a")
    exige(len(r.lignes) >= 2, "Affiche le résultat après la question.")
    exige(str(n) in r.lignes[-1].split(), f"Il y a {n} fois la lettre a dans « {m} ». Ce n'est pas ce que je vois sur la dernière ligne.")`,
      indices: ['Prépare un compteur à 0, puis visite chaque lettre avec <code>for lettre in mot:</code>', 'Dans la boucle : <code>if lettre == "a":</code>, puis ajoute 1 au compteur.'],
      solution: 'mot = input("Un mot ? ")\ntotal = 0\nfor lettre in mot:\n    if lettre == "a":\n        total = total + 1\nprint(total)' },
    { titre: 'Énigme : le message caché',
      consigne: 'Un espion a glissé des <code>X</code> partout dans son message. Affiche le message <b>sans les X</b>, sur une seule ligne. Quel est le rendez-vous ?',
      depart: 'message = "LXAXXLUXNXE"\n',
      controle: `
r = essai()
exige("LALUNE" not in code.replace(" ", "").upper(), "Tu as trouvé l'énigme ! Maintenant, laisse Python décoder le message tout seul.")
exige(r.texte.strip(), "Affiche le message décodé avec print.")
exige("X" not in r.texte, "Il reste des X à l'écran. Il ne faut garder que les autres lettres.")
exige("LALUNE" in r.texte.replace(" ", ""), "Les lettres doivent être collées sur une seule ligne. Construis le résultat dans une variable, puis affiche-la à la fin.")`,
      indices: ['Commence avec un texte vide : <code>resultat = ""</code>', '<code>!=</code> veut dire « différent de ». Garde la lettre si elle est différente de <code>"X"</code>.', 'Pour coller une lettre à la fin : <code>resultat = resultat + lettre</code>'],
      solution: 'message = "LXAXXLUXNXE"\nresultat = ""\nfor lettre in message:\n    if lettre != "X":\n        resultat = resultat + lettre\nprint(resultat)' },
  ],
}
