export default {
  id: 'dictionnaires',
  titre: 'L’inventaire du héros',
  resume: 'Les dictionnaires',
  code: `sac = {"potion": 3, "or": 10}
print(sac["potion"])
sac["carte"] = 1
sac["potion"] = 2
for objet in sac:
    print(objet, sac[objet])`,
  etapes: [
    { texte: 'Dans une liste, on cherche avec un numéro. Mais dans le sac d’un héros, on préfère chercher avec <b>un nom</b> : « combien de potions ? »',
      scene: { pixel: { type: 'robot', x: 400, y: 250 } } },
    { ligne: 1, texte: 'Un <b>dictionnaire</b> s’écrit avec des accolades <code>{ }</code>. Chaque casier a un nom, la <b>clé</b>, et un contenu, la <b>valeur</b>.',
      scene: { pixel: null, a: { type: 'boite', x: 130, y: 300, nom: 'potion', valeur: '3' }, b: { type: 'boite', x: 330, y: 300, nom: 'or', valeur: '10' } } },
    { ligne: 2, texte: '<code>sac["potion"]</code> ouvre le casier « potion » et y trouve 3.',
      scene: { ecran: { type: 'ecran', x: 660, y: 100, lignes: ['3'], mini: true } } },
    { ligne: 3, texte: 'Si le casier n’existe pas encore, Python le crée.',
      scene: { c: { type: 'boite', x: 530, y: 300, nom: 'carte', valeur: '1' } } },
    { ligne: 4, texte: 'Si le casier existe déjà, son contenu est remplacé : il reste 2 potions.',
      scene: { a: { valeur: '2' } } },
    { ligne: 6, texte: 'La boucle <code>for</code> visite toutes les clés, l’une après l’autre.',
      scene: { ecran: { lignes: ['3', 'potion 2', 'or 10', 'carte 1'] } } },
    { texte: 'Pour savoir si une clé existe, on écrit <code>if "or" in sac:</code>. C’est utile, car ouvrir un casier qui n’existe pas provoque une erreur.',
      scene: { q: { type: 'question', x: 270, y: 120, texte: '"or" in sac ?', reponse: 'oui' } } },
  ],
  missions: [
    { titre: 'La boutique',
      consigne: 'Demande au joueur ce qu’il veut acheter. Si l’objet est dans la boutique, affiche son <b>prix</b>. Sinon, affiche <samp>Inconnu</samp>.',
      depart: 'prix = {"pomme": 2, "bouclier": 30, "arc": 45}\n',
      controle: `
exige(compte("input") >= 1, "Pose la question au joueur avec input.")
p = essai(["pomme"]).variables.get("prix")
exige(isinstance(p, dict) and p, "Garde le dictionnaire prix.")
for o, v in p.items():
    r = essai([o])
    exige(v in r.nombres() and not r.contient("inconnu"), f"Si je demande « {o} », il faut afficher {v}.")
r = essai(["dragon"])
exige(r.contient("inconnu"), "Si je demande « dragon », qui n'est pas dans la boutique, il faut afficher Inconnu.")`,
      indices: ['Vérifie d’abord que l’objet existe, avec <code>in</code>.', '<code>if objet in prix:</code> puis <code>print(prix[objet])</code>, sans guillemets autour de <code>objet</code>.'],
      solution: 'prix = {"pomme": 2, "bouclier": 30, "arc": 45}\nobjet = input("Que veux-tu ? ")\nif objet in prix:\n    print(prix[objet])\nelse:\n    print("Inconnu")' },
    { titre: 'Le trésor',
      consigne: 'Le héros ouvre un coffre ! <b>Ajoute 5</b> à son <code>"or"</code>, et range <b>1</b> <code>"couronne"</code> dans le sac. Affiche ensuite chaque objet et sa quantité avec une boucle.',
      depart: 'sac = {"or": 10, "potion": 2}\n',
      controle: `
r = essai()
s = r.variables.get("sac")
exige(isinstance(s, dict), "La variable sac doit rester un dictionnaire.")
exige(s.get("or") == 15, f"Le sac devrait contenir 15 pièces d'or, mais il en contient {s.get('or')}.")
exige(s.get("couronne") == 1, "Il manque la couronne dans le sac, avec la valeur 1.")
exige(s.get("potion") == 2, "Les 2 potions doivent rester dans le sac.")
exige(compte("For") >= 1, "Le sac est bien rempli ! Affiche-le maintenant avec une boucle for.")
for o, v in s.items():
    exige(any(o in simple(l) and str(v) in l.split() for l in r.lignes), f"Il manque une ligne avec « {o} » et {v}.")`,
      indices: ['Pour ajouter 5 : <code>sac["or"] = sac["or"] + 5</code>', 'Dans la boucle <code>for objet in sac:</code>, la quantité est <code>sac[objet]</code>.'],
      solution: 'sac = {"or": 10, "potion": 2}\nsac["or"] = sac["or"] + 5\nsac["couronne"] = 1\nfor objet in sac:\n    print(objet, sac[objet])' },
    { titre: 'Énigme : le parchemin codé',
      consigne: 'Sur le parchemin, chaque chiffre cache une lettre. Le dictionnaire <code>cle</code> donne la solution. Décode le <code>message</code> et affiche le mot sur une seule ligne.',
      depart: 'cle = {"1": "T", "2": "R", "3": "E", "4": "S", "5": "O"}\nmessage = "123452"\n',
      controle: `
r = essai()
exige("TRESOR" not in code.replace("É", "E").upper(), "Tu as trouvé l'énigme ! Maintenant, laisse Python décoder le message tout seul.")
exige(r.texte.strip(), "Affiche le mot décodé avec print.")
exige("TRESOR" in r.texte.replace(" ", "").replace("\\r", ""), "Ce n'est pas encore le bon mot. Remplace chaque chiffre par sa lettre, et colle les lettres sur une seule ligne.")`,
      indices: ['Visite chaque chiffre du message avec une boucle <code>for</code>.', '<code>cle[chiffre]</code> donne la lettre cachée.', 'Construis le mot comme dans « Le message caché » : <code>mot = mot + cle[chiffre]</code>'],
      solution: 'cle = {"1": "T", "2": "R", "3": "E", "4": "S", "5": "O"}\nmessage = "123452"\nmot = ""\nfor chiffre in message:\n    mot = mot + cle[chiffre]\nprint(mot)' },
  ],
}
