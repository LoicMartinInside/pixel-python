export default {
  id: 'boucle-while',
  titre: 'Tant que… décollage !',
  resume: 'La boucle while',
  code: `compteur = 3
while compteur > 0:
    print(compteur)
    compteur = compteur - 1
print("Décollage !")`,
  etapes: [
    { texte: 'Parfois, on ne sait pas combien de fois répéter. On veut répéter <b>tant que</b> quelque chose est vrai : c’est <code>while</code>.',
      scene: { fusee: { type: 'fusee', x: 620, y: 260 } } },
    { ligne: 1, texte: 'On prépare le compte à rebours : 3 dans la boîte <code>compteur</code>.',
      scene: { boite: { type: 'boite', x: 150, y: 290, nom: 'compteur', valeur: '3' } } },
    { ligne: 2, texte: 'Est-ce que <code>compteur</code> est plus grand que 0 ? 3 &gt; 0, oui : on entre dans la boucle.',
      scene: { q: { type: 'question', x: 350, y: 110, texte: '3 > 0 ?', reponse: 'oui' } } },
    { ligne: 3, texte: 'On affiche 3.', scene: { ecran: { type: 'ecran', x: 390, y: 300, lignes: ['3'], mini: true } } },
    { ligne: 4, texte: 'On calcule 3 - 1, et on range le résultat, 2, dans la même boîte.', scene: { boite: { valeur: '2' } } },
    { ligne: 2, texte: 'On remonte et on repose la question. 2 &gt; 0 ? Oui, on continue.', scene: { q: { texte: '2 > 0 ?' } } },
    { ligne: 4, texte: 'On affiche 2, et le compteur passe à 1.', scene: { ecran: { lignes: ['3', '2'] }, boite: { valeur: '1' } } },
    { ligne: 2, texte: '1 &gt; 0 ? Oui. On affiche 1, et le compteur passe à 0.', scene: { q: { texte: '1 > 0 ?' }, ecran: { lignes: ['3', '2', '1'] }, boite: { valeur: '0' } } },
    { ligne: 2, texte: '0 &gt; 0 ? <b>Non !</b> La boucle s’arrête.', scene: { q: { texte: '0 > 0 ?', reponse: 'non' }, fusee: { feu: true } } },
    { ligne: 5, texte: 'Décollage ! Si on oublie de changer le compteur, la boucle ne s’arrête jamais. Pas de panique : il y a un bouton <b>Stop</b>.',
      scene: { q: null, ecran: { lignes: ['3', '2', '1', 'Décollage !'] }, fusee: { y: -160, feu: true } } },
  ],
  missions: [
    { titre: 'Compte à rebours',
      consigne: 'Compte de <b>10 jusqu’à 1</b> avec <code>while</code>, puis affiche <samp>Partez</samp>.',
      depart: 'n = 10\nwhile n > 0:\n    print(n)\n    n = n - 5\n',
      controle: `
exige(compte("While") >= 1, "Utilise une boucle while.")
r = essai()
exige(r.nombres() == list(range(10, 0, -1)), "Il faut afficher tous les nombres de 10 à 1, sans en sauter.")
exige(r.lignes and "partez" in simple(r.lignes[-1]), "La dernière ligne doit être « Partez ».")
exige(simple(r.texte).count("partez") == 1, "« Partez » ne doit s'afficher qu'une fois : ne décale pas ce print.")`,
      indices: ['De combien faut-il baisser <code>n</code> à chaque tour ?', 'Le <code>print("Partez")</code> se met à la fin, sans décalage.'],
      solution: 'n = 10\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Partez")' },
    { titre: 'Le mot magique',
      consigne: 'Redemande le mot magique <b>tant que</b> la réponse n’est pas <code>abracadabra</code>. Ensuite, affiche <samp>La porte s\'ouvre</samp>. <br><code>!=</code> veut dire « différent de ».',
      depart: 'mot = input("Mot magique ? ")\nwhile mot != "abracadabra":\n    print("Non !")\n',
      controle: `
exige(compte("While") >= 1, "Utilise une boucle while.")
exige(compte("input") >= 1, "Il faut poser la question avec input.")
r = essai(["abracadabra"])
exige(r.contient("la porte s'ouvre"), "Avec le bon mot, il faut afficher « La porte s'ouvre ».")
exige(dans_boucle("input"), "Dans la boucle, il faut redemander le mot. Sinon elle ne s'arrête jamais !")
r = essai(["sésame", "salade", "abracadabra"])
exige(r.lignes and "la porte s'ouvre" in simple(r.lignes[-1]), "Après deux erreurs puis le bon mot, la porte doit s'ouvrir.")
exige(simple(r.texte).count("la porte s'ouvre") == 1, "La porte ne doit s'ouvrir qu'une seule fois, après la boucle.")`,
      indices: ['Il faut reposer la question <b>dans</b> la boucle, avec une ligne décalée.', 'Dans la boucle : <code>mot = input("Mot magique ? ")</code>. Après la boucle, sans décalage : le <code>print</code>.'],
      solution: 'mot = input("Mot magique ? ")\nwhile mot != "abracadabra":\n    print("Non !")\n    mot = input("Mot magique ? ")\nprint("La porte s\'ouvre")' },
    { titre: 'La tirelire',
      consigne: 'Tu mets <b>4 euros</b> par semaine dans ta tirelire. Un jeu coûte <b>50 euros</b>. Combien de semaines faut-il ? Affiche la variable <code>semaines</code>.',
      depart: 'tirelire = 0\nsemaines = 0\nwhile tirelire < 50:\n    tirelire = tirelire + 4\n',
      controle: `
exige(compte("While") >= 1, "Utilise une boucle while.")
r = essai()
exige(r.variables.get("semaines") == 13, "La variable semaines n'a pas la bonne valeur. Ajoute 1 à chaque tour de boucle.")
exige(13 in r.nombres(), "Le compte est bon ! Affiche maintenant la variable semaines.")`,
      indices: ['À chaque tour, une semaine passe : <code>semaines = semaines + 1</code>', 'Le <code>print(semaines)</code> se met après la boucle, sans décalage.'],
      solution: 'tirelire = 0\nsemaines = 0\nwhile tirelire < 50:\n    tirelire = tirelire + 4\n    semaines = semaines + 1\nprint(semaines)' },
  ],
}
