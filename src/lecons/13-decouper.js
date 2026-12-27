export default {
  id: 'decouper',
  titre: 'Les ciseaux à texte',
  resume: 'Couper, chercher, remplacer',
  code: `mot = "chocolat"
print(mot[0:4])
print(mot[4:])
print(mot[-1])
print("cola" in mot)
print(mot.replace("o", "0"))`,
  etapes: [
    { ligne: 1, texte: 'Tu sais prendre une lettre avec son numéro. Avec des <b>ciseaux</b>, on peut prendre plusieurs lettres d’un coup.',
      scene: { m: { type: 'lettres', x: 400, y: 320, texte: 'chocolat', numeros: true }, ecran: { type: 'ecran', x: 400, y: 110, lignes: [], mini: true } } },
    { ligne: 2, texte: '<code>mot[0:4]</code> coupe de la lettre 0 jusqu’à la lettre 4, <b>sans la prendre</b>. On obtient les lettres 0, 1, 2 et 3.',
      scene: { m: { zone: [0, 4] }, ecran: { lignes: ['choc'] } } },
    { ligne: 3, texte: 'Sans nombre après les deux-points, on va <b>jusqu’au bout</b>. Et <code>mot[:4]</code> partirait du début.',
      scene: { m: { zone: [4, 8] }, ecran: { lignes: ['choc', 'olat'] } } },
    { ligne: 4, texte: 'Un numéro négatif compte <b>depuis la fin</b> : -1 est la dernière lettre, -2 l’avant-dernière. Et <code>mot[-2:]</code> donne les deux dernières.',
      scene: { m: { zone: [7, 8] }, ecran: { lignes: ['choc', 'olat', 't'] } } },
    { ligne: 5, texte: '<code>in</code> cherche un morceau dans le texte. Surprise : il y a « cola » dans chocolat ! Python répond <code>True</code>, qui veut dire « vrai ».',
      scene: { m: { zone: [3, 7] }, ecran: { lignes: ['choc', 'olat', 't', 'True'] } } },
    { ligne: 6, texte: '<code>replace</code> remplace un morceau par un autre, partout. Ici, chaque o devient un zéro. La variable <code>mot</code>, elle, ne change pas.',
      scene: { m: { zone: null }, r: { type: 'jeton', x: 400, y: 110, texte: '"ch0c0lat"', genre: 'texte' }, ecran: null } },
  ],
  missions: [
    { titre: 'Le nom de code',
      consigne: 'Demande un <b>prénom</b>, puis un <b>animal</b>. Le nom de code d’un espion, ce sont les <b>3 premières lettres</b> du prénom collées aux <b>2 dernières</b> de l’animal, le tout en <b>majuscules</b>. Avec Lina et tigre : <samp>LINRE</samp>',
      depart: 'prenom = input("Prénom ? ")\nanimal = input("Animal ? ")\n',
      controle: `
for p, a in [("Lina", "tigre"), ("Thomas", "loup"), ("Zoé", "chat")]:
    r = essai([p, a])
    but = p[:3] + a[-2:]
    exige(len(r.lignes) >= 3, "Affiche le nom de code après les deux questions.")
    fin = r.lignes[-1].replace(" ", "")
    exige(but.upper() in fin or but.lower() not in fin.lower(), f"Les lettres sont bonnes ! Mets-les en majuscules : {but.upper()}")
    exige(but.upper() in fin, f"Avec {p} et {a}, le nom de code devrait être {but.upper()}.")`,
      indices: ['<code>prenom[0:3]</code> donne les 3 premières lettres.', '<code>animal[-2:]</code> donne les 2 dernières.', 'Colle les deux avec <code>+</code> dans une variable, puis utilise <code>.upper()</code>.'],
      solution: 'prenom = input("Prénom ? ")\nanimal = input("Animal ? ")\ncode = prenom[0:3] + animal[-2:]\nprint(code.upper())' },
    { titre: 'Le parler pirate',
      consigne: 'Chez ces pirates, on prend la <b>première lettre</b> du mot, on la met <b>à la fin</b>, et on ajoute <code>ou</code>. Ainsi, <code>robot</code> devient <samp>obotrou</samp>. Demande un mot et traduis-le.',
      depart: 'mot = input("Un mot ? ")\n',
      controle: `
for m in ["robot", "pirate", "mer"]:
    r = essai([m])
    but = m[1:] + m[0] + "ou"
    exige(len(r.lignes) >= 2, "Affiche le mot traduit après la question.")
    exige(but in r.lignes[-1].replace(" ", ""), f"« {m} » devrait devenir « {but} ».")
    exige(but in r.lignes[-1], "Les lettres sont bonnes ! Colle les morceaux avec + pour qu'il n'y ait pas d'espace.")`,
      indices: ['Le mot sans sa première lettre, c’est <code>mot[1:]</code>.', 'Il y a trois morceaux à coller avec <code>+</code>.'],
      solution: 'mot = input("Un mot ? ")\nprint(mot[1:] + mot[0] + "ou")' },
    { titre: 'Énigme : le mot miroir',
      consigne: 'Le mot <code>kayak</code> a un pouvoir : on peut le lire à l’endroit <b>et</b> à l’envers ! Demande un mot. Affiche <samp>Miroir</samp> s’il a ce pouvoir, sinon affiche <samp>Normal</samp>.',
      depart: 'mot = input("Un mot ? ")\n',
      controle: `
for m in ["kayak", "radar", "robot", "elle", "salade"]:
    r = essai([m])
    bon, faux = ("miroir", "normal") if m == m[::-1] else ("normal", "miroir")
    exige(r.contient(bon) and not r.contient(faux), f"Avec « {m} », il faut afficher « {bon.capitalize()} », et seulement ça.")`,
      indices: ['Construis le mot à l’envers, puis compare-le avec le mot de départ.', 'Pars de <code>envers = ""</code>, et visite chaque lettre avec <code>for</code>.', 'Pour retourner le mot, colle chaque lettre <b>devant</b> : <code>envers = lettre + envers</code>'],
      solution: 'mot = input("Un mot ? ")\nenvers = ""\nfor lettre in mot:\n    envers = lettre + envers\nif mot == envers:\n    print("Miroir")\nelse:\n    print("Normal")' },
  ],
}
