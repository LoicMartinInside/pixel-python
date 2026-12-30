export default {
  id: 'js-fonctions',
  titre: 'Function, la machine',
  resume: 'Les fonctions',
  code: `function double(n) {
    return n * 2;
}

let resultat = double(4);
console.log(resultat);
console.log(double(10));`,
  etapes: [
    { texte: 'En Python, on fabrique une machine avec <code>def</code>. En JavaScript, on écrit le mot en entier : <code>function</code>.',
      scene: { pixel: { type: 'robot', x: 130, y: 280 } } },
    { ligne: 1, texte: 'La machine s’appelle <code>double</code>. On lui donne une chose, qu’elle appelle <code>n</code>.',
      scene: { pixel: { bras: true }, m: { type: 'machine', x: 400, y: 250, nom: 'double' } } },
    { ligne: 2, texte: 'Son travail est écrit entre les accolades. <code>return</code> dit ce qui sort de la machine, comme en Python.',
      scene: { pixel: { bras: false } } },
    { ligne: 5, texte: 'On utilise la machine en écrivant son nom. On lui donne 4.',
      scene: { e: { type: 'jeton', x: 400, y: 70, texte: '4', genre: 'nombre' } } },
    { ligne: 1, texte: 'Le 4 entre. Dans la machine, il s’appelle <code>n</code>.', scene: { m: { marche: true }, e: { y: 235, petit: true } } },
    { ligne: 2, texte: 'La machine calcule 4 * 2, et le résultat sort.', scene: { e: null, m: { marche: false }, s: { type: 'jeton', x: 560, y: 250, texte: '8', genre: 'nombre' } } },
    { ligne: 5, texte: 'Le 8 est rangé dans <code>resultat</code>.', scene: { b: { type: 'boite', x: 690, y: 330, nom: 'resultat', valeur: '' }, s: { x: 690, y: 312, petit: true } } },
    { ligne: 6, texte: 'On l’affiche.', scene: { ecran: { type: 'ecran', x: 680, y: 110, lignes: ['8'], mini: true } } },
    { ligne: 7, texte: 'Et la machine peut resservir autant de fois qu’on veut !', scene: { pixel: { joie: true }, ecran: { lignes: ['8', '20'] } } },
  ],
  missions: [
    { titre: 'La machine à crier',
      consigne: 'Complète la fonction <code>crier</code> pour qu’elle affiche le mot <b>en majuscules</b>, avec <code>mot.toUpperCase()</code>. Utilise-la ensuite pour crier <b>deux mots différents</b>.',
      depart: 'function crier(mot) {\n    console.log(mot);\n}\n\ncrier("bravo");\n',
      controle: `
const r = essai();
exige(typeof r.variables.crier === "function", "Je ne trouve pas la fonction crier.");
exige(r.lignes.length && r.lignes.every((l) => l === l.toUpperCase()), "Les mots doivent s’afficher en majuscules. Dans la fonction, utilise mot.toUpperCase().");
exige(compte("crier") >= 2, "Utilise la fonction crier deux fois, avec deux mots.");
exige(new Set(r.lignes).size >= 2, "Crie deux mots différents.");`,
      indices: ['Dans la fonction : <code>console.log(mot.toUpperCase());</code>', 'À la fin, ajoute une ligne <code>crier("...");</code> avec un autre mot.'],
      solution: 'function crier(mot) {\n    console.log(mot.toUpperCase());\n}\n\ncrier("bravo");\ncrier("encore");' },
    { titre: 'La machine à tripler',
      consigne: 'Fabrique une fonction <code>triple</code> qui <b>renvoie</b> le nombre multiplié par 3. Affiche ensuite <code>triple(5)</code>.',
      depart: '// Fabrique ta fonction ici\n\n\n// Puis utilise-la\n',
      controle: `
const r = essai();
const f = r.variables.triple;
exige(typeof f === "function", "Je ne trouve pas de fonction « triple ». Commence par function triple(n) {");
exige(f(2) !== undefined, "Ta fonction doit renvoyer le résultat avec return.");
for (const n of [2, 7, 100]) exige(f(n) === n * 3, "triple(" + n + ") devrait donner " + n * 3 + ", mais donne " + f(n) + ".");
exige(r.nombres().includes(15), "La fonction marche ! Affiche maintenant triple(5).");`,
      indices: ['Elle ressemble beaucoup à la fonction <code>double</code> de l’animation.', '<code>function triple(n) {</code> puis <code>return n * 3;</code> et une accolade <code>}</code>'],
      solution: 'function triple(n) {\n    return n * 3;\n}\n\nconsole.log(triple(5));' },
    { titre: 'La machine à comparer',
      consigne: 'Une fonction peut recevoir <b>deux</b> choses. Complète <code>plusGrand</code> pour qu’elle renvoie le plus grand des deux nombres.',
      depart: 'function plusGrand(a, b) {\n    return a;\n}\n\nconsole.log(plusGrand(8, 3));\nconsole.log(plusGrand(2, 9));\n',
      controle: `
const r = essai();
const f = r.variables.plusGrand;
exige(typeof f === "function", "Je ne trouve pas la fonction plusGrand.");
for (const [a, b] of [[8, 3], [2, 9], [5, 5], [-4, -1]])
  exige(f(a, b) === Math.max(a, b), "plusGrand(" + a + ", " + b + ") devrait donner " + Math.max(a, b) + ", mais donne " + f(a, b) + ".");
exige(r.nombres().join() === "8,9", "La fonction marche ! Garde les deux lignes qui affichent 8, puis 9.");`,
      indices: ['Il y a deux cas : utilise <code>if (a &gt; b) { ... } else { ... }</code>.', 'Dans un cas, <code>return a;</code>. Dans l’autre, <code>return b;</code>.'],
      solution: 'function plusGrand(a, b) {\n    if (a > b) {\n        return a;\n    } else {\n        return b;\n    }\n}\n\nconsole.log(plusGrand(8, 3));\nconsole.log(plusGrand(2, 9));' },
  ],
}
