export default {
  id: 'chrono',
  titre: 'Le chronomètre',
  resume: 'Mesurer le temps',
  code: `import time
from pixel import *

print("Appuie sur une touche !")
debut = time.time()
touche()
fin = time.time()
duree = fin - debut
print(round(duree, 1))`,
  etapes: [
    { ligne: 1, texte: 'Ton ordinateur a une horloge. Le module <code>time</code> permet de la lire.',
      scene: { c: { type: 'chrono', x: 200, y: 230, valeur: '' } } },
    { ligne: 5, texte: '<code>time.time()</code> donne un très grand nombre : les <b>secondes</b> passées depuis le 1er janvier 1970 ! On garde l’heure de départ. Ici, on ne montre que les derniers chiffres.',
      scene: { d: { type: 'boite', x: 460, y: 160, nom: 'debut', valeur: '…40.0' }, c: { valeur: '0.0' } } },
    { ligne: 6, texte: 'Le programme attend une touche. Pendant ce temps, l’horloge continue d’avancer.',
      scene: { c: { valeur: '1.7' } } },
    { ligne: 7, texte: 'Une touche ! On lit l’heure une deuxième fois.',
      scene: { c: { valeur: '3.2' }, f: { type: 'boite', x: 660, y: 160, nom: 'fin', valeur: '…43.2' } } },
    { ligne: 8, texte: 'La durée, c’est l’heure de la <b>fin</b> moins l’heure du <b>début</b>.',
      scene: { u: { type: 'boite', x: 560, y: 340, nom: 'duree', valeur: '3.2…' } } },
    { ligne: 9, texte: 'Le résultat a beaucoup de chiffres après la virgule. <code>round(duree, 1)</code> l’arrondit et n’en garde qu’un.',
      scene: { d: null, f: null, u: { y: 130 }, ecran: { type: 'ecran', x: 560, y: 310, lignes: ['Appuie…', '3.2'], mini: true } } },
  ],
  missions: [
    { titre: 'Calcul éclair',
      consigne: 'Demande au joueur combien font <b>7 × 8</b>, et mesure le temps qu’il met à répondre. Affiche ensuite <samp>Juste</samp> ou <samp>Faux</samp>, puis son temps en secondes, arrondi à <b>1 chiffre</b> après la virgule.',
      depart: 'import time\n\n',
      controle: `
exige(compte("input") >= 1, "Pose la question avec input.")
for rep, d, bon in [(56, 3.2, True), (54, 7.4, False), (56, 12.7, True)]:
    r = essai([rep], delais=[d])
    exige(r.contient("juste") == bon and r.contient("faux") != bon, f"Quand le joueur répond {rep}, il faut afficher « {'Juste' if bon else 'Faux'} », et seulement ça.")
    vus = r.nombres()
    exige(any(abs(n - d) < 0.05 for n in vus), f"Le joueur a mis {d} secondes, mais je ne vois pas ce temps. Lis l'heure juste avant la question, et juste après.")
    exige(d in vus, f"Le temps est bon ! Arrondis-le avec round pour afficher {d}.")`,
      indices: ['Lis l’heure dans <code>debut</code> <b>avant</b> le <code>input</code>, et dans <code>fin</code> tout de suite après.', '<code>round(fin - debut, 1)</code> donne le temps arrondi.'],
      solution: 'import time\n\ndebut = time.time()\nreponse = int(input("7 x 8 ? "))\nfin = time.time()\nif reponse == 56:\n    print("Juste")\nelse:\n    print("Faux")\nprint(round(fin - debut, 1), "secondes")' },
    { titre: 'Cinq secondes pile', ecran: true,
      consigne: 'Le joueur appuie sur une touche, compte <b>5 secondes dans sa tête</b>, puis appuie encore. S’il s’est trompé de moins d’<b>une demi-seconde</b>, affiche <samp>Gagné</samp>. Sinon, affiche <samp>Trop court</samp> ou <samp>Trop long</samp>.',
      depart: 'import time\nfrom pixel import *\n\nprint("Appuie, compte 5 secondes, puis appuie encore.")\n',
      controle: `
exige(compte("touche") >= 1, "Attends les touches avec touche().")
for avant, d, but in [(2, 5.1, "gagné"), (0, 4.7, "gagné"), (8, 3, "trop court"), (1, 4.2, "trop court"), (3, 6, "trop long"), (0, 11, "trop long")]:
    r = essai(touches=["espace", "espace"], delais=[avant, d])
    vus = [m for m in ("gagné", "trop court", "trop long") if r.montre(m)]
    exige(vus, "Affiche Gagné, Trop court ou Trop long après la deuxième touche. Il faut attendre deux touches, pas plus.")
    exige(vus == [but], f"Le joueur a attendu {avant} s, puis appuyé deux fois à {d} s d'écart : il faut afficher « {but.capitalize()} ». Le temps se compte entre les deux touches.")`,
      indices: ['Il faut deux <code>touche()</code>. L’heure de départ se lit <b>après</b> la première.', 'C’est gagné entre 4.5 et 5.5 secondes.', 'Teste d’abord <code>if duree < 4.5:</code>, puis <code>elif duree > 5.5:</code>.'],
      solution: 'import time\nfrom pixel import *\n\nprint("Appuie, compte 5 secondes, puis appuie encore.")\ntouche()\ndebut = time.time()\ntouche()\nduree = time.time() - debut\nif duree < 4.5:\n    print("Trop court")\nelif duree > 5.5:\n    print("Trop long")\nelse:\n    print("Gagné")\nprint(round(duree, 2))' },
    { titre: 'Énigme : les réflexes', ecran: true,
      consigne: 'Crée un jeu de réflexes :<ul><li>l’écran est <code>"red"</code> pendant un temps <b>au hasard</b>, de 1 à 4 secondes</li><li>il devient <code>"green"</code> : vite, une touche !</li><li>affiche le temps de réaction, avec <b>2 chiffres</b> après la virgule</li></ul>Personne ne réagit en moins de <b>0.1</b> seconde. Celui qui y arrive a appuyé trop tôt : affiche <samp>Tricheur</samp> à la place du temps.',
      depart: 'import time\nfrom random import randint\nfrom pixel import *\n\n',
      controle: `
exige(compte("touche") >= 1, "Attends la touche avec touche().")
exige(compte("randint", "choice", "uniform", "random") >= 1, "L'attente doit être au hasard : utilise randint(1, 4).")
durees = []
for h, d in [(1, 0.35), (4, 0.35), (2, 1.28)]:
    r = essai(hasard=[h], touches=["espace"], delais=[d])
    fonds = [r_["couleur"].lower() for r_ in r.formes if r_["t"] == "fond" or (r_["t"] == "rect" and r_["l"] >= 400 and r_["h"] >= 300)]
    exige("red" in fonds and "green" in fonds and fonds.index("red") < fonds.index("green"), "L'écran doit être red, puis devenir green. Utilise effacer.")
    exige(not r.montre("tricheur"), f"Avec un temps de {d} s, le joueur n'a pas triché.")
    vus = r.nombres() + [float(m) for a in r.formes if a["t"] == "texte" for m in a["texte"].split() if m.replace(".", "", 1).isdigit()]
    exige(any(abs(n - d) < 0.02 for n in vus), f"Le joueur a réagi en {d} s après le vert, mais je ne vois pas ce temps. Lis l'heure juste quand l'écran devient vert.")
    exige(d in vus, f"Le temps est bon ! Arrondis-le avec round pour afficher {d}.")
    durees.append(r.duree)
exige(durees[1] - durees[0] > 2.5, "Le temps d'attente ne change pas. Attends avec pause, en utilisant le nombre tiré au hasard.")
r = essai(hasard=[2], touches=["espace"], delais=[0.01])
exige(r.montre("tricheur"), "En 0.01 seconde, c'est trop rapide pour être vrai : affiche Tricheur.")
exige(not any(abs(n - 0.01) < 0.005 for n in r.nombres()), "Quand le joueur triche, n'affiche pas son temps.")`,
      indices: ['<code>effacer("red")</code>, puis <code>pause(randint(1, 4))</code>, puis <code>effacer("green")</code>.', 'Lis l’heure juste après le vert, attends la touche, puis calcule la durée.', 'Si on appuie pendant le rouge, <code>touche()</code> répond tout de suite : la durée est presque 0. Un <code>if</code> suffit !'],
      solution: 'import time\nfrom random import randint\nfrom pixel import *\n\neffacer("red")\npause(randint(1, 4))\neffacer("green")\ndebut = time.time()\ntouche()\nduree = time.time() - debut\nif duree < 0.1:\n    print("Tricheur")\nelse:\n    print(round(duree, 2))' },
  ],
}
