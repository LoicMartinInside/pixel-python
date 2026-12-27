export default {
  id: 'afficher',
  titre: 'Faire parler l’ordinateur',
  resume: 'La commande print',
  code: `print("Bonjour")
print("Je suis Pixel")`,
  etapes: [
    { texte: 'Voici Pixel, un robot. Il fait exactement ce qu’on lui écrit. À droite, il y a un <b>programme</b> : une liste d’ordres.',
      scene: { pixel: { type: 'robot', x: 170, y: 250 }, ecran: { type: 'ecran', x: 550, y: 200, lignes: [] } } },
    { ligne: 1, texte: 'Pixel commence toujours par la première ligne. <code>print</code> veut dire « affiche ». Le texte à afficher est entre guillemets.',
      scene: { pixel: { bras: true }, mot: { type: 'jeton', x: 170, y: 95, texte: '"Bonjour"', genre: 'texte' } } },
    { ligne: 1, texte: 'Hop ! Le texte s’envole vers l’écran.',
      scene: { mot: { x: 550, y: 160 } } },
    { ligne: 1, texte: 'Regarde bien : les guillemets ont disparu. Ils servent seulement à dire à Pixel où le texte commence et où il finit.',
      scene: { pixel: { bras: false }, mot: null, ecran: { lignes: ['Bonjour'] } } },
    { ligne: 2, texte: 'Pixel passe ensuite à la ligne suivante, dans l’ordre, de haut en bas.',
      scene: { pixel: { bras: true }, mot2: { type: 'jeton', x: 170, y: 95, texte: '"Je suis Pixel"', genre: 'texte' } } },
    { ligne: 2, texte: 'Chaque <code>print</code> écrit sur une nouvelle ligne. À toi de faire parler l’ordinateur !',
      scene: { pixel: { bras: false, joie: true }, mot2: null, ecran: { lignes: ['Bonjour', 'Je suis Pixel'] } } },
  ],
  missions: [
    { titre: 'Ton premier programme',
      consigne: 'Fais afficher à l’ordinateur : <samp>Bonjour tout le monde</samp>',
      depart: '# Écris ton programme en dessous\n',
      controle: `
r = essai()
exige(r.texte.strip(), "Rien ne s'affiche pour l'instant. Utilise print pour écrire à l'écran.")
exige(r.contient("bonjour tout le monde"), "Je vois du texte, mais pas « Bonjour tout le monde ». Vérifie chaque mot.")`,
      indices: ['La commande pour afficher s’appelle <code>print</code>.', 'Le texte va entre parenthèses et entre guillemets : <code>print("ton texte")</code>'],
      solution: 'print("Bonjour tout le monde")' },
    { titre: 'Présente-toi',
      consigne: 'Écris un programme qui te présente en <b>trois lignes</b> : ton prénom, ce que tu aimes, et ce que tu veux. C’est toi qui choisis !',
      depart: 'print("Je m\'appelle ...")\n',
      controle: `
r = essai()
exige(len(r.lignes) >= 3, f"Il faut au moins 3 lignes à l'écran. Pour l'instant j'en compte {len(r.lignes)}.")
exige("..." not in r.lignes[0], "Remplace les trois petits points par ton prénom.")
exige(len(set(r.lignes)) >= 3, "Tes lignes se répètent : écris trois choses différentes.")`,
      indices: ['Il faut un <code>print</code> par ligne.', 'Si ton texte contient une apostrophe, pas de souci : les guillemets <code>"</code> autour suffisent.'],
      solution: 'print("Je m\'appelle Pixel")\nprint("J\'aime les étoiles")\nprint("Je veux aller sur la Lune")' },
    { titre: 'Répare le programme',
      consigne: 'Ce programme est cassé ! Il devrait afficher <samp>Au secours</samp> puis <samp>Merci</samp>. Trouve les deux erreurs.',
      depart: 'print("Au secours)\npritn("Merci")\n',
      controle: `
r = essai()
exige(r.contient("au secours"), "Il manque « Au secours » à l'écran.")
exige(r.contient("merci"), "Il manque « Merci » à l'écran.")`,
      indices: ['Clique sur « Lancer » et lis le message d’erreur : il te dit à quelle ligne regarder.', 'Ligne 1 : compte les guillemets. Ligne 2 : lis le nom de la commande lettre par lettre.'],
      solution: 'print("Au secours")\nprint("Merci")' },
  ],
}
