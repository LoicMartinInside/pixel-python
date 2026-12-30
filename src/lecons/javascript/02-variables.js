export default {
  id: 'js-variables',
  titre: 'let fabrique la boîte',
  resume: 'Les variables avec let',
  code: `let score = 5;
console.log(score);
score = 8;
console.log(score);`,
  etapes: [
    { texte: 'En JavaScript aussi, on range des choses dans des <b>variables</b>. Mais il faut d’abord fabriquer la boîte.',
      scene: { pixel: { type: 'robot', x: 130, y: 260 }, ecran: { type: 'ecran', x: 620, y: 200, lignes: [] } } },
    { ligne: 1, texte: 'Le mot <code>let</code> demande une boîte neuve. Pixel colle l’étiquette <code>score</code> dessus.',
      scene: { pixel: { bras: true }, boite: { type: 'boite', x: 350, y: 280, nom: 'score', valeur: '' }, v: { type: 'jeton', x: 350, y: 90, texte: '5', genre: 'nombre' } } },
    { ligne: 1, texte: 'Comme en Python, <code>=</code> veut dire « range dans la boîte ».',
      scene: { pixel: { bras: false }, v: { y: 262, petit: true } } },
    { ligne: 2, texte: 'Sans guillemets, <code>console.log(score)</code> affiche ce qu’il y a dans la boîte.',
      scene: { ecran: { lignes: ['5'] } } },
    { ligne: 3, texte: 'Pour changer le contenu, on n’écrit <b>plus</b> <code>let</code> : la boîte existe déjà.',
      scene: { pixel: { bras: true }, v2: { type: 'jeton', x: 350, y: 90, texte: '8', genre: 'nombre' } } },
    { ligne: 3, texte: 'Le 8 prend la place du 5.',
      scene: { pixel: { bras: false }, v: { x: 470, y: 400, efface: true }, v2: { y: 262, petit: true } } },
    { ligne: 4, texte: 'L’écran affiche 8. À retenir : <code>let</code> une seule fois, pour créer la boîte.',
      scene: { v: null, pixel: { joie: true }, ecran: { lignes: ['5', '8'] } } },
  ],
  missions: [
    { titre: 'Ta première boîte',
      consigne: 'Crée avec <code>let</code> une variable <code>animal</code> qui contient le nom de ton animal préféré, puis affiche-la.',
      depart: '// Crée la variable animal\n\n// Affiche la variable\n',
      controle: `
const r = essai();
exige("animal" in r.variables, "Je ne trouve pas de variable qui s’appelle « animal ». Crée-la avec let.");
exige(typeof r.variables.animal === "string" && r.variables.animal.trim(), "La variable animal doit contenir un texte, entre guillemets.");
exige(r.lignes.length, "La variable est bien rangée. Il reste à l’afficher avec console.log.");
exige(r.contient(r.variables.animal), "Affiche le contenu de la boîte : console.log(animal), sans guillemets.");`,
      indices: ['Pour créer une boîte : <code>let nom_de_la_boite = "quelque chose";</code>', 'Pour afficher une variable, ne mets pas de guillemets : <code>console.log(animal);</code>'],
      solution: 'let animal = "chat";\nconsole.log(animal);' },
    { titre: 'Une boîte, pas deux',
      consigne: 'Le héros a 3 vies, puis il tombe dans un piège : il en a <b>2</b>. L’écran doit montrer 3, puis 2. Mais il y a une erreur : lance le programme et répare-le.',
      depart: 'let vies = 3;\nconsole.log(vies);\n\nlet vies = 2;\nconsole.log(vies);\n',
      controle: `
const r = essai();
exige(r.variables.vies === 2, "À la fin du programme, la variable vies doit contenir 2.");
exige(r.nombres().join() === "3,2", "L’écran doit montrer 3, puis 2.");`,
      indices: ['La boîte <code>vies</code> est fabriquée deux fois. Quel mot fabrique une boîte ?', 'Garde le premier <code>let</code> et enlève le deuxième.'],
      solution: 'let vies = 3;\nconsole.log(vies);\n\nvies = 2;\nconsole.log(vies);' },
    { titre: 'La phrase magique',
      consigne: 'Avec des virgules, <code>console.log</code> affiche plusieurs choses à la suite. Range ton âge dans <code>age</code> et affiche une phrase comme : <samp>J\'ai 10 ans</samp>',
      depart: 'let age = 0;\nconsole.log("J\'ai", age);\n',
      controle: `
const r = essai();
const a = r.variables.age;
exige(typeof a === "number", "La variable age doit contenir un nombre, sans guillemets.");
exige(a > 0, "Change le 0 pour mettre ton vrai âge.");
exige(r.contient("j'ai " + a + " ans"), "L’écran doit montrer : J'ai " + a + " ans");
exige(/age/.test(code.split("console.log").slice(1).join()), "Utilise la variable age dans ton console.log.");`,
      indices: ['Change d’abord la valeur de <code>age</code>.', 'Tu peux ajouter un troisième morceau après une autre virgule : <code>console.log("J\'ai", age, "...");</code>'],
      solution: 'let age = 10;\nconsole.log("J\'ai", age, "ans");' },
  ],
}
