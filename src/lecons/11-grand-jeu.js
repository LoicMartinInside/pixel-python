export default {
  id: 'grand-jeu',
  titre: 'Ton premier vrai jeu',
  resume: 'Devine le nombre',
  code: `from random import randint

secret = randint(1, 20)
choix = int(input("Nombre ? "))
if choix == secret:
    print("Gagné !")`,
  etapes: [
    { texte: 'Tu sais afficher, ranger, demander, choisir et répéter. C’est tout ce qu’il faut pour créer un <b>vrai jeu</b> !',
      scene: { pixel: { type: 'robot', x: 400, y: 260, joie: true }, a: { type: 'jeton', x: 150, y: 90, texte: 'print', genre: 'signe' }, b: { type: 'jeton', x: 290, y: 90, texte: 'input', genre: 'signe' }, c: { type: 'jeton', x: 400, y: 90, texte: 'if', genre: 'signe' }, d: { type: 'jeton', x: 505, y: 90, texte: 'for', genre: 'signe' }, e: { type: 'jeton', x: 640, y: 90, texte: 'while', genre: 'signe' } } },
    { ligne: 1, texte: 'Une nouveauté : <code>randint</code> tire un nombre <b>au hasard</b>, comme un dé.',
      scene: { a: null, b: null, c: null, d: null, e: null, pixel: { x: 130, joie: false }, de: { type: 'de', x: 400, y: 110, texte: '?' } } },
    { ligne: 3, texte: 'Pixel tire un nombre entre 1 et 20 et le cache dans la boîte <code>secret</code>. Même toi, tu ne le connais pas !',
      scene: { boite: { type: 'boite', x: 400, y: 310, nom: 'secret', valeur: '?' }, de: { texte: '14', tourne: true } } },
    { ligne: 4, texte: 'Le joueur propose un nombre.',
      scene: { de: null, enfant: { type: 'enfant', x: 670, y: 270 }, n: { type: 'jeton', x: 670, y: 110, texte: '10', genre: 'nombre' } } },
    { ligne: 5, texte: 'On compare : est-ce le bon ?',
      scene: { q: { type: 'question', x: 400, y: 110, texte: '10 == secret ?', reponse: 'non' } } },
    { texte: 'Raté ! Ce serait bien de donner un indice, « plus grand » ou « plus petit », et de pouvoir rejouer. C’est toi qui vas construire ça, en trois missions.',
      scene: { q: null, n: null, pixel: { bras: true } } },
  ],
  missions: [
    { titre: 'Gagné ou perdu',
      consigne: 'Ajoute un <code>else</code> : si le joueur se trompe, affiche <samp>Perdu</samp> suivi du nombre secret.',
      depart: 'from random import randint\n\nsecret = randint(1, 20)\nchoix = int(input("Ton nombre ? "))\nif choix == secret:\n    print("Gagné")\n',
      controle: `
exige(compte("randint") >= 1, "Garde randint pour tirer le nombre au hasard.")
r = essai([14], hasard=[14])
exige(r.contient("gagné") and not r.contient("perdu"), "Quand le joueur trouve, il faut afficher Gagné, et seulement ça.")
r = essai([3], hasard=[14])
exige(r.contient("perdu") and not r.contient("gagné"), "Quand le joueur se trompe, il faut afficher Perdu.")
exige("14" in r.lignes[-1], "Montre aussi le nombre secret quand le joueur a perdu.")`,
      indices: ['<code>else:</code> se met tout à gauche, au même niveau que <code>if</code>.', '<code>print("Perdu, c\'était", secret)</code>'],
      solution: 'from random import randint\n\nsecret = randint(1, 20)\nchoix = int(input("Ton nombre ? "))\nif choix == secret:\n    print("Gagné")\nelse:\n    print("Perdu, c\'était", secret)' },
    { titre: 'Des indices et des essais',
      consigne: 'Le joueur rejoue <b>tant qu’il</b> n’a pas trouvé. À chaque erreur, affiche <samp>Plus grand</samp> si le secret est plus grand, ou <samp>Plus petit</samp>. À la fin, affiche <samp>Gagné</samp>.',
      depart: 'from random import randint\n\nsecret = randint(1, 20)\nchoix = int(input("Ton nombre ? "))\nwhile choix != secret:\n    if choix < secret:\n        print("Plus grand")\n    # Il manque un else ici\n\n    choix = int(input("Encore ? "))\n',
      controle: `
exige(compte("While") >= 1, "Utilise une boucle while.")
exige(compte("randint") >= 1, "Garde randint pour tirer le nombre au hasard.")
r = essai([14], hasard=[14])
exige(r.contient("gagné") and not r.contient("plus"), "Si le joueur trouve du premier coup, affiche seulement Gagné.")
r = essai([5, 14], hasard=[14])
exige(r.contient("plus grand") and not r.contient("plus petit"), "Le secret est 14 et je propose 5 : il faut afficher Plus grand.")
exige(r.contient("gagné"), "Quand le joueur finit par trouver, affiche Gagné.")
r = essai([19, 14], hasard=[14])
exige(r.contient("plus petit") and not r.contient("plus grand"), "Le secret est 14 et je propose 19 : il faut afficher Plus petit.")
r = essai([10, 18, 14], hasard=[14])
exige(simple(r.texte).count("gagné") == 1, "Gagné ne doit s'afficher qu'une fois, à la fin.")`,
      indices: ['Le <code>else:</code> doit être aligné avec le <code>if</code>, dans la boucle.', 'Le <code>print("Gagné")</code> se met tout en bas, sans décalage.'],
      solution: 'from random import randint\n\nsecret = randint(1, 20)\nchoix = int(input("Ton nombre ? "))\nwhile choix != secret:\n    if choix < secret:\n        print("Plus grand")\n    else:\n        print("Plus petit")\n    choix = int(input("Encore ? "))\nprint("Gagné")' },
    { titre: 'Le score final',
      consigne: 'Compte les essais dans une variable <code>essais</code>. Quand le joueur gagne, affiche combien d’essais il a faits. Exemple : <samp>Gagné en 3 essais</samp>. Ensuite, fais jouer quelqu’un de ta famille !',
      depart: 'from random import randint\n\nsecret = randint(1, 20)\nessais = 1\nchoix = int(input("Ton nombre ? "))\n\n# Reprends ta boucle ici, et compte les essais\n',
      controle: `
exige(compte("While") >= 1, "Utilise une boucle while.")
exige(compte("randint") >= 1, "Garde randint pour tirer le nombre au hasard.")
for reponses in [[14], [5, 14], [10, 18, 12, 14]]:
    r = essai(reponses, hasard=[14])
    n = len(reponses)
    exige(r.variables.get("essais") == n, f"Le joueur a fait {n} essai(s), mais la variable essais contient {r.variables.get('essais')}.")
    exige("gagné" in simple(r.lignes[-1]) and str(n) in r.lignes[-1].split(), f"La dernière ligne doit dire : Gagné en {n} essais")`,
      indices: ['Tu peux copier la boucle de la mission d’avant.', 'Dans la boucle : <code>essais = essais + 1</code>', 'À la fin : <code>print("Gagné en", essais, "essais")</code>'],
      solution: 'from random import randint\n\nsecret = randint(1, 20)\nessais = 1\nchoix = int(input("Ton nombre ? "))\nwhile choix != secret:\n    if choix < secret:\n        print("Plus grand")\n    else:\n        print("Plus petit")\n    choix = int(input("Encore ? "))\n    essais = essais + 1\nprint("Gagné en", essais, "essais")' },
  ],
}
