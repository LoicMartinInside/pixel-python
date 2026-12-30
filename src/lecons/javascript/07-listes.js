const w = (valeur, i, x) => ({ type: 'wagon', x, y: 270, valeur, numero: i })
export default {
  id: 'js-listes',
  titre: 'Encore des wagons',
  resume: 'Les listes, push et for… of',
  code: `let train = ["lion", "singe"];
console.log(train[0]);
train.push("zèbre");
for (let animal of train) {
    console.log(animal);
}
console.log(train.length);`,
  etapes: [
    { texte: 'Tu te souviens du train des <b>listes</b> ? JavaScript a le même. On l’appelle aussi un <b>tableau</b>.',
      scene: { loco: { type: 'loco', x: 110, y: 270 } } },
    { ligne: 1, texte: 'Les crochets <code>[ ]</code> fabriquent la liste, et le premier wagon porte toujours le numéro <b>0</b>.',
      scene: { a: w('lion', 0, 260), b: w('singe', 1, 410) } },
    { ligne: 2, texte: '<code>train[0]</code> regarde dans le wagon numéro 0. Il y trouve le lion.',
      scene: { a: { actif: true }, ecran: { type: 'ecran', x: 660, y: 95, lignes: ['lion'], mini: true } } },
    { ligne: 3, texte: 'Pour accrocher un wagon à la fin, <code>append</code> devient <code>push</code>, qui veut dire « pousser ».',
      scene: { a: { actif: false }, c: w('zèbre', 2, 560) } },
    { ligne: 4, texte: 'Pour visiter tous les wagons, on écrit <code>of</code>, et pas <code>in</code> comme en Python. C’est un petit mot, mais il change tout !',
      scene: { a: { actif: true }, ecran: { lignes: ['lion', 'lion'] } } },
    { ligne: 5, texte: 'Le lion, le singe, le zèbre : chacun son tour.',
      scene: { a: { actif: false }, c: { actif: true }, ecran: { lignes: ['lion', 'lion', 'singe', 'zèbre'] } } },
    { ligne: 7, texte: 'Et <code>train.length</code> compte les wagons, comme <code>len(train)</code> en Python. Il y en a 3.',
      scene: { c: { actif: false }, ecran: { lignes: ['lion', 'singe', 'zèbre', '3'] } } },
  ],
  missions: [
    { titre: 'La boîte à goûter',
      consigne: 'Crée une liste <code>gouter</code> avec <b>au moins 3 choses</b> à manger, puis affiche <b>combien</b> il y en a, avec <code>length</code>.',
      depart: 'let gouter = ["pomme"];\n',
      controle: `
const r = essai();
const g = r.variables.gouter;
exige(Array.isArray(g), "La variable gouter doit être une liste, avec des crochets [ ].");
exige(g.length >= 3, "Ta liste contient " + g.length + " chose(s). Il en faut au moins 3.");
exige(r.lignes.length, "Affiche le nombre de choses avec console.log.");
exige(r.nombres().includes(g.length), "L’écran doit montrer " + g.length + ", le nombre de choses dans la liste.");
exige(/gouter\\s*\\.\\s*length/.test(code), "Laisse JavaScript compter : gouter.length");`,
      indices: ['Les choses sont séparées par des virgules : <code>["pomme", "pain", "chocolat"]</code>', '<code>console.log(gouter.length);</code>'],
      solution: 'let gouter = ["pomme", "pain", "chocolat"];\nconsole.log(gouter.length);' },
    { titre: 'L’équipe',
      consigne: 'Ajoute <code>"Nour"</code> à la liste avec <code>push</code>, puis encourage <b>chaque joueur</b> avec une boucle : <samp>Allez Léo</samp>…',
      depart: 'let equipe = ["Léo", "Mia", "Sacha"];\n\n// Ajoute Nour\n\n// Encourage tout le monde\n',
      controle: `
const r = essai();
const l = r.variables.equipe;
exige(Array.isArray(l) && l.includes("Nour"), "Nour n’est pas dans la liste. Utilise equipe.push(...)");
exige(compte("for in") === 0, "Avec in, JavaScript donne les numéros des wagons. Pour avoir les prénoms, écris of.");
exige(compte("for") >= 1, "Utilise une boucle for pour encourager tout le monde.");
for (const p of ["Léo", "Mia", "Sacha", "Nour"]) exige(r.contient("allez " + p), "Il manque « Allez " + p + " » à l’écran.");
exige(r.lignes.length === 4, "Il faut 4 lignes, une par joueur. J’en compte " + r.lignes.length + ".");`,
      indices: ['<code>equipe.push("Nour");</code>', '<code>for (let nom of equipe) {</code> puis <code>console.log("Allez", nom);</code> et une accolade <code>}</code>'],
      solution: 'let equipe = ["Léo", "Mia", "Sacha"];\nequipe.push("Nour");\nfor (let nom of equipe) {\n    console.log("Allez", nom);\n}' },
    { titre: 'Le record',
      consigne: 'Voici tes scores. Trouve <b>le plus grand</b> avec une boucle : range-le dans la variable <code>record</code>, puis affiche-la.',
      depart: 'let scores = [12, 45, 7, 30];\nlet record = 0;\n\nfor (let score of scores) {\n\n}\n',
      controle: `
const r = essai();
exige(r.variables.record === Math.max(...r.variables.scores), "La variable record ne contient pas le plus grand score. À chaque tour, demande-toi si score est plus grand que record.");
exige(compte("for") >= 1 && compte("if") >= 1, "Le record est bon ! Essaie maintenant de le trouver avec une boucle for et un if.");
exige(r.nombres().at(-1) === r.variables.record, "Affiche la variable record à la fin.");`,
      indices: ['Dans la boucle, compare : <code>if (score &gt; record) { ... }</code>', 'Si le score est plus grand, range-le : <code>record = score;</code>'],
      solution: 'let scores = [12, 45, 7, 30];\nlet record = 0;\n\nfor (let score of scores) {\n    if (score > record) {\n        record = score;\n    }\n}\nconsole.log(record);' },
  ],
}
