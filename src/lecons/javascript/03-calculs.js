export default {
  id: 'js-calculs',
  titre: 'Le piège du plus',
  resume: 'Les nombres et les textes',
  code: `let pommes = 3 + 2;
console.log(pommes * 2);
console.log("3" + 2);
console.log(Number("3") + 2);`,
  etapes: [
    { texte: 'Pour calculer, JavaScript utilise les mêmes signes que Python : <code>+</code>, <code>-</code>, <code>*</code> et <code>/</code>.',
      scene: { a: { type: 'jeton', x: 160, y: 120, texte: '+', genre: 'signe' }, b: { type: 'jeton', x: 320, y: 120, texte: '-', genre: 'signe' }, c: { type: 'jeton', x: 480, y: 120, texte: '*', genre: 'signe' }, d: { type: 'jeton', x: 640, y: 120, texte: '/', genre: 'signe' }, pixel: { type: 'robot', x: 400, y: 290 } } },
    { ligne: 1, texte: '3 + 2, ça fait 5. Le résultat est rangé dans la boîte <code>pommes</code>.',
      scene: { a: null, b: null, c: null, d: null, pixel: null, boite: { type: 'boite', x: 200, y: 290, nom: 'pommes', valeur: '5' }, ecran: { type: 'ecran', x: 640, y: 200, lignes: [] } } },
    { ligne: 2, texte: 'On peut calculer avec une variable : 5 * 2, ça fait 10.',
      scene: { ecran: { lignes: ['10'] } } },
    { ligne: 3, texte: 'Attention, piège ! <code>"3"</code> avec des guillemets est un <b>texte</b>. Et on lui ajoute le nombre 2…',
      scene: { boite: null, t: { type: 'jeton', x: 130, y: 150, texte: '"3"', genre: 'texte' }, p: { type: 'jeton', x: 240, y: 150, texte: '+', genre: 'signe' }, n: { type: 'jeton', x: 340, y: 150, texte: '2', genre: 'nombre' } } },
    { ligne: 3, texte: 'Python refuserait ce mélange, avec une erreur. JavaScript, lui, <b>colle</b> les deux sans rien dire : ça donne 32 !',
      scene: { t: { x: 190 }, p: null, n: { x: 270 }, ecran: { lignes: ['10', '32'] } } },
    { ligne: 4, texte: '<code>Number</code> transforme le texte en nombre. Maintenant, le calcul est bon : 5.',
      scene: { t: null, n: null, r: { type: 'jeton', x: 230, y: 150, texte: '5', genre: 'nombre' }, ecran: { lignes: ['10', '32', '5'] } } },
    { texte: 'Retiens bien ce piège : une réponse donnée à <code>prompt</code> est toujours un texte, même si on tape un nombre.',
      scene: { r: null, pixel: { type: 'robot', x: 230, y: 250, joie: true } } },
  ],
  missions: [
    { titre: 'Calcul géant',
      consigne: 'Combien de secondes y a-t-il dans une heure ? Une heure a <b>60</b> minutes, et chaque minute a <b>60</b> secondes. Laisse JavaScript calculer !',
      depart: 'console.log(60);\n',
      controle: `
const r = essai();
exige(r.nombres().includes(3600), "Ce n’est pas encore le bon nombre. Il faut multiplier 60 par 60.");
exige(!code.includes("3600"), "Le nombre est bon, mais laisse JavaScript faire le calcul : 60 * 60");`,
      indices: ['Multiplier s’écrit avec une étoile : <code>*</code>', 'Tu peux mettre le calcul directement dans <code>console.log(...)</code>.'],
      solution: 'console.log(60 * 60);' },
    { titre: 'La monnaie',
      consigne: 'Tu as <b>20</b> euros. Tu achètes <b>4</b> places de manège à <b>3</b> euros chacune. Calcule ce qu’il te reste dans la variable <code>reste</code>, puis affiche-la.',
      depart: 'let argent = 20;\nlet prix = 3;\nlet nombre = 4;\n\nlet reste = 0;\n',
      controle: `
const r = essai();
exige(r.variables.reste === 8, "La variable reste ne contient pas le bon résultat. Enlève le prix des 4 places à ton argent.");
exige(r.nombres().includes(8), "Le calcul est bon ! Il reste à afficher la variable reste.");
exige(code.split("prix").length > 2, "Utilise les variables argent, prix et nombre dans ton calcul.");`,
      indices: ['Les quatre places coûtent <code>prix * nombre</code>.', '<code>let reste = argent - ...</code>'],
      solution: 'let argent = 20;\nlet prix = 3;\nlet nombre = 4;\n\nlet reste = argent - prix * nombre;\nconsole.log(reste);' },
    { titre: 'Dans dix ans',
      consigne: 'Ce programme demande ton âge et devrait dire celui que tu auras dans 10 ans. Mais si on répond 10, il affiche 1010 ! Lance-le, puis répare-le.',
      depart: 'let age = prompt("Ton âge ? ");\nconsole.log("Dans 10 ans, tu auras", age + 10, "ans");\n',
      controle: `
for (const a of [10, 8, 41]) {
  const r = essai([a]);
  exige(r.contient("tu auras " + (a + 10) + " ans"), "Si on répond " + a + ", il faut afficher : tu auras " + (a + 10) + " ans. La réponse de prompt est-elle un nombre ou un texte ?");
}`,
      indices: ['<code>prompt</code> donne un texte. Ajouter 10 à un texte, c’est coller 10 à la fin.', 'Entoure la question avec <code>Number( ... )</code>.'],
      solution: 'let age = Number(prompt("Ton âge ? "));\nconsole.log("Dans 10 ans, tu auras", age + 10, "ans");' },
  ],
}
