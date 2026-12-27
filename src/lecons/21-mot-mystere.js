const mot = (props) => ({ type: 'lettres', x: 400, y: 120, ...props })
export default {
  id: 'mot-mystere',
  titre: 'Le mot mystère',
  resume: 'Ton grand jeu du niveau 2',
  code: `secret = "robot"
trouvees = ["o", "t"]
affiche = ""
for lettre in secret:
    if lettre in trouvees:
        affiche = affiche + lettre
    else:
        affiche = affiche + "_"
print(affiche)`,
  etapes: [
    { texte: 'Voici le projet du niveau : un mot est caché, et le joueur propose des lettres pour le découvrir.',
      scene: { m: mot({ texte: '_____' }), enfant: { type: 'enfant', x: 640, y: 310 }, pixel: { type: 'robot', x: 160, y: 310 } } },
    { ligne: 1, texte: 'L’ordinateur connaît le mot secret : robot.', scene: { m: { texte: 'robot' }, enfant: null, pixel: null } },
    { ligne: 2, texte: 'Le joueur a déjà trouvé deux lettres, rangées dans une liste.',
      scene: { a: { type: 'jeton', x: 340, y: 230, texte: '"o"', genre: 'texte' }, b: { type: 'jeton', x: 450, y: 230, texte: '"t"', genre: 'texte' } } },
    { ligne: 5, texte: 'On regarde chaque lettre du mot. <code>in</code> répond à la question : est-elle dans la liste ? Le r n’y est pas…',
      scene: { m: { actif: 0 } } },
    { ligne: 8, texte: '… alors on colle un tiret à la place.', scene: { r: { type: 'lettres', x: 400, y: 350, texte: '_' } } },
    { ligne: 6, texte: 'Le o est dans la liste : on colle la vraie lettre.', scene: { m: { actif: 1 }, r: { texte: '_o' } } },
    { ligne: 9, texte: 'On continue jusqu’au bout, puis on affiche. À toi de construire le jeu complet, en trois missions !',
      scene: { m: { actif: null }, r: { texte: '_o_ot' } } },
  ],
  missions: [
    { titre: 'Une lettre à la fois',
      consigne: 'Le mot secret est <code>robot</code>. Demande <b>une lettre</b> au joueur, puis affiche le mot avec un tiret <code>_</code> à la place des autres lettres. Avec <code>o</code> : <samp>_o_o_</samp>',
      depart: 'secret = "robot"\n',
      controle: `
exige(compte("input") >= 1, "Demande une lettre avec input.")
for l in ["o", "r", "z"]:
    r = essai([l])
    but = "".join(c if c == l else "_" for c in "robot")
    exige(len(r.lignes) >= 2, "Affiche le mot après la question.")
    exige(r.lignes[-1].replace(" ", "") == but, f"Avec la lettre {l}, la dernière ligne doit montrer {but}")`,
      indices: ['Construis le texte à afficher lettre par lettre, en partant de <code>""</code>.', 'Compare chaque lettre du mot avec celle du joueur : si c’est la même, colle la lettre, sinon colle <code>"_"</code>.'],
      solution: 'secret = "robot"\nchoix = input("Une lettre ? ")\naffiche = ""\nfor lettre in secret:\n    if lettre == choix:\n        affiche = affiche + lettre\n    else:\n        affiche = affiche + "_"\nprint(affiche)' },
    { titre: 'Jusqu’au bout',
      consigne: 'Le joueur propose maintenant des lettres <b>jusqu’à trouver tout le mot</b>. Garde les lettres proposées dans une liste et montre le mot après chaque essai. À la fin, affiche <samp>Gagné</samp>.',
      depart: 'secret = "robot"\ntrouvees = []\n',
      controle: `
exige(compte("While") >= 1, "On ne sait pas combien d'essais il faudra : utilise une boucle while.")
for reponses in [["r", "o", "b", "t"], ["z", "t", "o", "a", "b", "r"]]:
    r = essai(reponses)
    exige(r.contient("robot"), "Quand toutes les lettres sont trouvées, le mot entier doit s'afficher.")
    exige("_" in r.texte, "Montre le mot avec des tirets pendant la partie.")
    exige(r.lignes and "gagné" in simple(r.lignes[-1]), "Quand le mot est complet, la dernière ligne doit dire Gagné.")
    exige(simple(r.texte).count("gagné") == 1, "Gagné ne doit s'afficher qu'une fois, à la fin.")
r = essai(["o", "r", "b", "t"])
exige("_o_o_" in r.texte.replace(" ", "") and "ro_o_" in r.texte.replace(" ", ""), "Après chaque essai, montre toutes les lettres déjà trouvées : _o_o_, puis ro_o_")`,
      indices: ['Le mot est complet quand il n’y a plus de tiret : <code>while "_" in affiche:</code>', 'Avant la boucle, mets <code>affiche = "_"</code> pour pouvoir y entrer.', 'À chaque tour : demande une lettre, ajoute-la avec <code>append</code>, puis reconstruis <code>affiche</code> en partant de <code>""</code>.'],
      solution: 'secret = "robot"\ntrouvees = []\naffiche = "_"\nwhile "_" in affiche:\n    trouvees.append(input("Une lettre ? "))\n    affiche = ""\n    for lettre in secret:\n        if lettre in trouvees:\n            affiche = affiche + lettre\n        else:\n            affiche = affiche + "_"\n    print(affiche)\nprint("Gagné")' },
    { titre: 'Cinq vies',
      consigne: 'Le jeu complet ! Pioche le mot au hasard avec <code>choice</code>. Le joueur a <b>5 vies</b> et en perd une à chaque mauvaise lettre. À 0 vie, affiche <samp>Perdu</samp> et le mot secret. Garde la variable <code>vies</code>. Ajoute ensuite tes propres mots !',
      depart: 'from random import choice\n\nmots = ["robot", "dragon", "pirate"]\nvies = 5\n',
      controle: `
exige(compte("choice") >= 1, "Pioche le mot secret avec choice(mots).")
exige(compte("While") >= 1, "Utilise une boucle while.")
r = essai(["r", "o", "b", "t"], hasard=["robot"])
exige(r.contient("gagné") and not r.contient("perdu"), "Quand le joueur trouve toutes les lettres, il faut afficher Gagné, et seulement ça.")
exige(r.variables.get("vies") == 5, "Une bonne lettre ne doit pas enlever de vie.")
r = essai(["z", "r", "x", "o", "b", "t"], hasard=["robot"])
exige(r.contient("gagné") and not r.contient("perdu"), "Avec seulement deux erreurs, le joueur peut encore gagner.")
exige(r.variables.get("vies") == 3, f"Après deux mauvaises lettres, il doit rester 3 vies, pas {r.variables.get('vies')}.")
r = essai(["z", "x", "w", "k", "q"], hasard=["robot"])
exige(r.contient("perdu") and not r.contient("gagné"), "Après 5 mauvaises lettres, il faut afficher Perdu, et seulement ça.")
exige("robot" in simple(" ".join(r.lignes[-2:])), "Quand le joueur a perdu, montre-lui le mot secret.")`,
      indices: ['Reprends ton programme de la mission d’avant.', 'La boucle a deux conditions : <code>while "_" in affiche and vies > 0:</code>', 'Si la lettre n’est pas dans le mot : <code>if choix not in secret:</code>, enlève une vie.', 'Après la boucle, regarde s’il reste des vies pour choisir entre Gagné et Perdu.'],
      solution: 'from random import choice\n\nmots = ["robot", "dragon", "pirate"]\nvies = 5\nsecret = choice(mots)\ntrouvees = []\naffiche = "_"\nwhile "_" in affiche and vies > 0:\n    choix = input("Une lettre ? ")\n    trouvees.append(choix)\n    if choix not in secret:\n        vies = vies - 1\n    affiche = ""\n    for lettre in secret:\n        if lettre in trouvees:\n            affiche = affiche + lettre\n        else:\n            affiche = affiche + "_"\n    print(affiche, "vies :", vies)\nif vies > 0:\n    print("Gagné")\nelse:\n    print("Perdu, c\'était", secret)' },
  ],
}
