export default {
  id: 'js-afficher',
  titre: 'Une nouvelle langue',
  resume: 'La commande console.log',
  code: `console.log("Bonjour");
console.log("Je parle JavaScript");`,
  etapes: [
    { texte: 'Pixel apprend une deuxième langue : <b>JavaScript</b>. C’est la langue des pages web. Les idées sont les mêmes qu’en Python, mais les mots changent.',
      scene: { pixel: { type: 'robot', x: 170, y: 250 }, ecran: { type: 'ecran', x: 550, y: 200, lignes: [] } } },
    { ligne: 1, texte: 'En Python, pour afficher, tu écrivais <code>print</code>. En JavaScript, c’est <code>console.log</code>, avec un point au milieu.',
      scene: { pixel: { bras: true }, mot: { type: 'jeton', x: 170, y: 95, texte: '"Bonjour"', genre: 'texte' } } },
    { ligne: 1, texte: 'Le texte est toujours entre guillemets, et il s’envole vers l’écran.',
      scene: { mot: { x: 550, y: 160 } } },
    { ligne: 1, texte: 'Regarde la fin de la ligne : le point-virgule <code>;</code> termine l’ordre, comme un point termine une phrase.',
      scene: { pixel: { bras: false }, mot: null, ecran: { lignes: ['Bonjour'] } } },
    { ligne: 2, texte: 'Ensuite, Pixel passe à la ligne suivante, de haut en bas, comme en Python.',
      scene: { pixel: { bras: true }, mot2: { type: 'jeton', x: 170, y: 95, texte: '"Je parle JavaScript"', genre: 'texte' } } },
    { ligne: 2, texte: 'Chaque <code>console.log</code> écrit sur une nouvelle ligne. À toi !',
      scene: { pixel: { bras: false, joie: true }, mot2: null, ecran: { lignes: ['Bonjour', 'Je parle JavaScript'] } } },
  ],
  missions: [
    { titre: 'Bonjour, JavaScript',
      consigne: 'Fais afficher à l’ordinateur : <samp>Bonjour JavaScript</samp>',
      depart: '// Écris ton programme en dessous\n',
      controle: `
const r = essai();
exige(r.lignes.length, "Rien ne s’affiche pour l’instant. Utilise console.log pour écrire à l’écran.");
exige(r.contient("bonjour javascript"), "Je vois du texte, mais pas « Bonjour JavaScript ». Vérifie chaque mot.");`,
      indices: ['La commande pour afficher s’appelle <code>console.log</code>, avec un point au milieu.', 'Le texte va entre parenthèses et entre guillemets : <code>console.log("ton texte");</code>'],
      solution: 'console.log("Bonjour JavaScript");' },
    { titre: 'Traduis le programme',
      consigne: 'Voici un programme Python :<pre>print("Trois")\nprint("Deux")\nprint("Un")\nprint("Partez")</pre>Écris le même en JavaScript.',
      depart: 'console.log("Trois");\n',
      controle: `
const r = essai();
exige(r.lignes.length >= 4, "Il faut 4 lignes à l’écran. Pour l’instant, j’en compte " + r.lignes.length + ".");
exige(simple(r.texte) === "trois deux un partez", "L’écran doit montrer Trois, Deux, Un, Partez, dans cet ordre.");`,
      indices: ['Il faut un <code>console.log</code> par ligne.', 'Le texte entre guillemets ne change pas. Seule la commande change.'],
      solution: 'console.log("Trois");\nconsole.log("Deux");\nconsole.log("Un");\nconsole.log("Partez");' },
    { titre: 'Répare le programme',
      consigne: 'Ce programme est cassé ! Il devrait afficher <samp>Au secours</samp> puis <samp>Merci</samp>. Trouve les deux erreurs.',
      depart: 'console.log("Au secours);\nconsole.lgo("Merci");\n',
      controle: `
const r = essai();
exige(r.contient("au secours"), "Il manque « Au secours » à l’écran.");
exige(r.contient("merci"), "Il manque « Merci » à l’écran.");`,
      indices: ['Clique sur « Lancer » et lis le message d’erreur : il te dit à quelle ligne regarder.', 'Ligne 1 : compte les guillemets. Ligne 2 : lis le nom de la commande lettre par lettre.'],
      solution: 'console.log("Au secours");\nconsole.log("Merci");' },
  ],
}
