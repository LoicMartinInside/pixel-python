export default {
  id: 'entiers',
  titre: 'Partager sans casser',
  resume: 'Division entière et reste',
  code: `bonbons = 17
amis = 5
print(bonbons / amis)
print(bonbons // amis)
print(bonbons % amis)
print(bonbons % 2)`,
  etapes: [
    { ligne: 1, texte: 'Tu as 17 bonbons à partager. Un nombre sans virgule comme 17 s’appelle un <b>entier</b>.',
      scene: { b: { type: 'billes', x: 400, y: 300, n: 17 } } },
    { ligne: 3, texte: 'La division <code>/</code> donne un nombre à virgule : 3.4. Mais on ne va pas couper les bonbons en morceaux !',
      scene: { ecran: { type: 'ecran', x: 150, y: 95, lignes: ['3.4'], mini: true } } },
    { ligne: 4, texte: '<code>//</code> est la <b>division entière</b> : combien de paquets de 5 bonbons complets peut-on faire ? Il y en a 3.',
      scene: { b: { x: 460, paquet: 5 }, ecran: { lignes: ['3.4', '3'] } } },
    { ligne: 5, texte: '<code>%</code> donne le <b>reste</b> : ce qui ne rentre dans aucun paquet. Il reste 2 bonbons, en jaune.',
      scene: { ecran: { lignes: ['3.4', '3', '2'] } } },
    { ligne: 6, texte: 'Avec des paquets de 2, il reste 1 bonbon tout seul : 17 est <b>impair</b>. Si <code>n % 2</code> vaut 0, le nombre est <b>pair</b>.',
      scene: { b: { x: 400, paquet: 2 }, ecran: { lignes: ['3.4', '3', '2', '1'] } } },
    { texte: 'Le reste sert partout. Si <code>n % 3 == 0</code>, alors n est dans la table de 3 : tous les paquets sont complets.',
      scene: { b: { n: 15, paquet: 3 }, ecran: null } },
  ],
  missions: [
    { titre: 'Le partage du trésor',
      consigne: 'Demande le nombre de <b>pièces</b>, puis le nombre de <b>pirates</b>. Affiche la <b>part</b> de chaque pirate, puis, sur la ligne suivante, combien de pièces il <b>reste</b>. Avec 17 et 5 : <samp>3</samp> puis <samp>2</samp>.',
      depart: 'pieces = int(input("Pièces ? "))\npirates = int(input("Pirates ? "))\n',
      controle: `
for a, b in [(17, 5), (100, 7), (12, 4), (3, 8)]:
    r = essai([a, b])
    exige(len(r.lignes) >= 4, "Après les deux questions, il faut deux lignes : la part, puis le reste.")
    exige("." not in r.lignes[-2] or not any(c.isdigit() for c in r.lignes[-2].split(".")[-1]), "La part a une virgule. Utilise la division entière : //")
    exige(str(a // b) in r.lignes[-2].replace(".", " ").split(), f"{a} pièces pour {b} pirates : chacun reçoit {a // b} pièces.")
    exige(str(a % b) in r.lignes[-1].replace(".", " ").split(), f"{a} pièces pour {b} pirates : il reste {a % b} pièces.")`,
      indices: ['Il y a une opération pour la part, et une autre pour le reste.', '<code>//</code> donne la part, <code>%</code> donne le reste.'],
      solution: 'pieces = int(input("Pièces ? "))\npirates = int(input("Pirates ? "))\nprint(pieces // pirates)\nprint(pieces % pirates)' },
    { titre: 'Les deux équipes',
      consigne: 'Chaque joueur a un numéro. Les numéros <b>pairs</b> vont chez les <samp>Rouges</samp>, les <b>impairs</b> chez les <samp>Bleus</samp>. Demande un numéro et affiche son équipe.',
      depart: 'numero = int(input("Ton numéro ? "))\n',
      controle: `
for n in [4, 7, 10, 33, 0, 1]:
    r = essai([n])
    bon, faux = ("rouge", "bleu") if n % 2 == 0 else ("bleu", "rouge")
    exige(r.contient(bon) and not r.contient(faux), f"Le numéro {n} est {'pair' if n % 2 == 0 else 'impair'} : il faut afficher « {bon.capitalize()}s », et seulement ça.")`,
      indices: ['Regarde le reste de la division par 2.', '<code>if numero % 2 == 0:</code>'],
      solution: 'numero = int(input("Ton numéro ? "))\nif numero % 2 == 0:\n    print("Rouges")\nelse:\n    print("Bleus")' },
    { titre: 'Énigme : le marchand',
      consigne: 'Un marchand rend la monnaie avec le <b>moins</b> de billets et de pièces possible. Il a des billets de <b>10</b>, des pièces de <b>2</b> et des pièces de <b>1</b>. Demande la somme, puis affiche sur trois lignes le nombre de chaque. Avec 37 : <samp>3</samp> <samp>3</samp> <samp>1</samp>',
      depart: 'somme = int(input("Somme à rendre ? "))\n',
      controle: `
def nombres(ligne):
    import re
    return [int(x) for x in re.findall(r"\\d+", ligne)]
for s in [37, 8, 50, 21, 99]:
    r = essai([s])
    exige(len(r.lignes) >= 4, "Après la question, il faut trois lignes : les billets de 10, les pièces de 2, les pièces de 1.")
    reste = s % 10
    for ligne, nom, but in zip(r.lignes[-3:], ["billets de 10", "pièces de 2", "pièces de 1"], [s // 10, reste // 2, reste % 2]):
        exige(but in nombres(ligne), f"Pour rendre {s} euros, il faut {but} {nom}. Je lis : « {ligne} ».")`,
      indices: ['Commence par les billets : <code>somme // 10</code>.', 'Après les billets, que reste-t-il à rendre ? Range-le dans une variable <code>reste</code>.', 'Refais la même chose avec <code>reste</code> et les pièces de 2.'],
      solution: 'somme = int(input("Somme à rendre ? "))\nreste = somme % 10\nprint(somme // 10)\nprint(reste // 2)\nprint(reste % 2)' },
  ],
}
