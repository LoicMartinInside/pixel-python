export default {
  id: 'js-grand-jeu',
  titre: 'Le jeu du coffre',
  resume: 'Devine le code secret',
  code: `let hasard = Math.random();
let secret = Math.floor(hasard * 20) + 1;
let choix = Number(prompt("Code ? "));
if (choix === secret) {
    console.log("Ouvert !");
}`,
  etapes: [
    { texte: 'Dernière leçon du niveau : tu vas programmer un <b>coffre-fort</b> dont personne ne connaît le code, même pas toi !',
      scene: { pixel: { type: 'robot', x: 170, y: 260, joie: true }, coffre: { type: 'coffre', x: 560, y: 230 } } },
    { ligne: 1, texte: '<code>Math.random()</code> tire un nombre au hasard entre 0 et 1, avec des chiffres après la virgule. Par exemple 0.675.',
      scene: { coffre: null, pixel: { x: 110, joie: false }, h: { type: 'jeton', x: 400, y: 80, texte: '0.675', genre: 'nombre' } } },
    { ligne: 2, texte: 'On veut un nombre de 1 à 20. D’abord, on multiplie par 20 : 0.675 * 20, ça fait 13.5.',
      scene: { h: { texte: '13.5' } } },
    { ligne: 2, texte: '<code>Math.floor</code> coupe ce qui dépasse après la virgule : 13.5 devient 13.',
      scene: { h: { texte: '13' } } },
    { ligne: 2, texte: 'Pour l’instant, on a un nombre de 0 à 19. On ajoute 1 : de 1 à 20 ! Le 14 est caché dans la boîte <code>secret</code>.',
      scene: { h: null, boite: { type: 'boite', x: 400, y: 310, nom: 'secret', valeur: '?' } } },
    { ligne: 3, texte: 'Le joueur propose un code. <code>Number</code> transforme sa réponse en nombre.',
      scene: { enfant: { type: 'enfant', x: 670, y: 270 }, n: { type: 'jeton', x: 670, y: 110, texte: '10', genre: 'nombre' } } },
    { ligne: 4, texte: 'On compare : est-ce le bon ?',
      scene: { q: { type: 'question', x: 380, y: 110, texte: '10 === secret ?', reponse: 'non' } } },
    { texte: 'Raté ! À toi de construire la suite : les indices, les essais et le score, en trois missions.',
      scene: { q: null, n: null, pixel: { bras: true } } },
  ],
  missions: [
    { titre: 'Ouvert ou fermé',
      consigne: 'Ajoute un <code>else</code> : si le joueur se trompe, affiche <samp>Fermé</samp> suivi du code secret.',
      depart: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet choix = Number(prompt("Code ? "));\nif (choix === secret) {\n    console.log("Ouvert");\n}\n',
      controle: `
exige(compte("Math.random") >= 1, "Garde Math.random pour tirer le code au hasard.");
let r = essai([14], { hasard: 0.675 });
exige(r.variables.secret === 14, "Ne change pas la ligne qui fabrique le code secret : il doit aller de 1 à 20.");
exige(r.contient("ouvert") && !r.contient("fermé"), "Quand le joueur trouve, il faut afficher Ouvert, et seulement ça.");
r = essai([3], { hasard: 0.675 });
exige(r.contient("fermé") && !r.contient("ouvert"), "Quand le joueur se trompe, il faut afficher Fermé.");
exige(r.lignes.at(-1).includes("14"), "Montre aussi le code secret quand le joueur a perdu.");`,
      indices: ['<code>else {</code> se met juste après l’accolade <code>}</code> du <code>if</code>.', '<code>console.log("Fermé, c\'était", secret);</code>'],
      solution: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet choix = Number(prompt("Code ? "));\nif (choix === secret) {\n    console.log("Ouvert");\n} else {\n    console.log("Fermé, c\'était", secret);\n}' },
    { titre: 'Des indices et des essais',
      consigne: 'Le joueur rejoue <b>tant qu’il</b> n’a pas trouvé. À chaque erreur, affiche <samp>Plus grand</samp> si le code est plus grand, ou <samp>Plus petit</samp>. À la fin, affiche <samp>Ouvert</samp>.',
      depart: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet choix = Number(prompt("Code ? "));\nwhile (choix !== secret) {\n    if (choix < secret) {\n        console.log("Plus grand");\n    }\n    // Il manque un else juste au-dessus\n\n    choix = Number(prompt("Encore ? "));\n}\n',
      controle: `
exige(compte("while") >= 1, "Utilise une boucle while.");
exige(compte("Math.random") >= 1, "Garde Math.random pour tirer le code au hasard.");
const jeu = { hasard: 0.675 };
let r = essai([14], jeu);
exige(r.variables.secret === 14, "Ne change pas la ligne qui fabrique le code secret : il doit aller de 1 à 20.");
exige(r.contient("ouvert") && !r.contient("plus"), "Si le joueur trouve du premier coup, affiche seulement Ouvert.");
r = essai([5, 14], jeu);
exige(r.contient("plus grand") && !r.contient("plus petit"), "Le code est 14 et je propose 5 : il faut afficher Plus grand.");
r = essai([19, 14], jeu);
exige(r.contient("plus petit") && !r.contient("plus grand"), "Le code est 14 et je propose 19 : il faut afficher Plus petit.");
r = essai([10, 18, 14], jeu);
exige(simple(r.texte).split("ouvert").length === 2, "Ouvert ne doit s’afficher qu’une fois, à la fin.");`,
      indices: ['Remplace l’accolade <code>}</code> du <code>if</code> par <code>} else { ... }</code>.', 'Le <code>console.log("Ouvert");</code> se met tout en bas, après la dernière accolade.'],
      solution: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet choix = Number(prompt("Code ? "));\nwhile (choix !== secret) {\n    if (choix < secret) {\n        console.log("Plus grand");\n    } else {\n        console.log("Plus petit");\n    }\n    choix = Number(prompt("Encore ? "));\n}\nconsole.log("Ouvert");' },
    { titre: 'Le meilleur cambrioleur',
      consigne: 'Compte les essais dans une variable <code>essais</code>. Quand le coffre s’ouvre, affiche combien il en a fallu. Exemple : <samp>Ouvert en 3 essais</samp>. Ensuite, organise un concours en famille !',
      depart: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet essais = 1;\nlet choix = Number(prompt("Code ? "));\n\n// Reprends ta boucle ici, et compte les essais\n',
      controle: `
exige(compte("while") >= 1, "Utilise une boucle while.");
exige(compte("Math.random") >= 1, "Garde Math.random pour tirer le code au hasard.");
for (const reponses of [[14], [5, 14], [10, 18, 12, 14]]) {
  const r = essai(reponses, { hasard: 0.675 });
  const n = reponses.length;
  exige(r.variables.secret === 14, "Ne change pas la ligne qui fabrique le code secret : il doit aller de 1 à 20.");
  exige(r.variables.essais === n, "Le joueur a fait " + n + " essai(s), mais la variable essais contient " + r.variables.essais + ".");
  exige(r.lignes.length && r.lignes.at(-1).toLowerCase().includes("ouvert") && r.lignes.at(-1).split(/\\s+/).includes(String(n)), "La dernière ligne doit dire : Ouvert en " + n + " essais");
}`,
      indices: ['Tu peux copier la boucle de la mission d’avant.', 'Dans la boucle : <code>essais++;</code>', 'À la fin : <code>console.log("Ouvert en", essais, "essais");</code>'],
      solution: 'let secret = Math.floor(Math.random() * 20) + 1;\nlet essais = 1;\nlet choix = Number(prompt("Code ? "));\nwhile (choix !== secret) {\n    if (choix < secret) {\n        console.log("Plus grand");\n    } else {\n        console.log("Plus petit");\n    }\n    choix = Number(prompt("Encore ? "));\n    essais++;\n}\nconsole.log("Ouvert en", essais, "essais");' },
  ],
}
