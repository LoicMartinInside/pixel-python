const pas = (n) => ({ x: 130 + n * 180 })
export default {
  id: 'js-boucle-for',
  titre: 'Trois ordres en un',
  resume: 'La boucle for',
  code: `for (let tour = 0; tour < 3; tour++) {
    console.log("Saut", tour);
}
console.log("Fini");`,
  etapes: [
    { texte: 'En Python, tu écrivais <code>for tour in range(3)</code>. En JavaScript, on détaille tout : il y a <b>trois parties</b>, séparées par des points-virgules.',
      scene: { sol: { type: 'plots', x: 400, y: 385, n: 4 }, pixel: { type: 'robot', y: 315, ...pas(0), mini: true } } },
    { ligne: 1, texte: 'Partie 1, <b>le départ</b> : <code>let tour = 0</code> fabrique la boîte <code>tour</code> et y met 0.',
      scene: { boite: { type: 'boite', x: 130, y: 110, nom: 'tour', valeur: '0', mini: true } } },
    { ligne: 1, texte: 'Partie 2, <b>la question</b> : <code>tour &lt; 3</code>. Tant que c’est vrai, on fait un tour. 0 &lt; 3, oui !',
      scene: { q: { type: 'question', x: 400, y: 110, texte: '0 < 3 ?', reponse: 'oui' } } },
    { ligne: 2, texte: 'Pixel fait ce qui est entre les accolades : il affiche « Saut 0 ».',
      scene: { pixel: pas(1), ecran: { type: 'ecran', x: 680, y: 115, lignes: ['Saut 0'], mini: true } } },
    { ligne: 1, texte: 'Partie 3, <b>le pas</b> : <code>tour++</code> ajoute 1 à la boîte. C’est un raccourci pour <code>tour = tour + 1</code>. Et on repose la question.',
      scene: { boite: { valeur: '1' }, q: { texte: '1 < 3 ?' } } },
    { ligne: 2, texte: 'Encore un saut !', scene: { pixel: pas(2), ecran: { lignes: ['Saut 0', 'Saut 1'] } } },
    { ligne: 2, texte: 'On ajoute 1, et 2 &lt; 3 : dernier saut.',
      scene: { boite: { valeur: '2' }, q: { texte: '2 < 3 ?' }, pixel: pas(3), ecran: { lignes: ['Saut 0', 'Saut 1', 'Saut 2'] } } },
    { ligne: 1, texte: 'On ajoute encore 1. 3 &lt; 3 ? <b>Non !</b> La boucle est finie.',
      scene: { boite: { valeur: '3' }, q: { texte: '3 < 3 ?', reponse: 'non' } } },
    { ligne: 4, texte: 'Cette ligne est après l’accolade <code>}</code> : elle n’est faite qu’une seule fois.',
      scene: { q: null, pixel: { joie: true }, ecran: { lignes: ['Saut 0', 'Saut 1', 'Saut 2', 'Fini'] } } },
  ],
  missions: [
    { titre: 'Hourra !',
      consigne: 'Affiche <samp>Hourra</samp> <b>5 fois</b>, en écrivant un seul <code>console.log</code>.',
      depart: 'for (let tour = 0; tour < 2; tour++) {\n    console.log("Hourra");\n}\n',
      controle: `
const r = essai();
const n = simple(r.texte).split("hourra").length - 1;
exige(n === 5, "Je compte " + n + " fois « Hourra ». Il en faut 5.");
exige(compte("for") >= 1 && compte("console.log") === 1, "Utilise une boucle for et un seul console.log.");`,
      indices: ['La boucle continue tant que <code>tour &lt; 2</code>. Quel nombre faut-il changer ?'],
      solution: 'for (let tour = 0; tour < 5; tour++) {\n    console.log("Hourra");\n}' },
    { titre: 'De 1 à 10',
      consigne: 'Affiche les nombres de <b>1 à 10</b> avec une boucle <code>for</code>. Cette fois, c’est toi qui choisis le départ et la fin !',
      depart: 'for (let n = 0; n < 10; n++) {\n    console.log(n);\n}\n',
      controle: `
const r = essai();
exige(compte("for") >= 1, "Utilise une boucle for.");
exige(r.nombres().join() === "1,2,3,4,5,6,7,8,9,10", "Il faut afficher 1, 2, 3... jusqu’à 10. Regarde bien le premier et le dernier nombre.");`,
      indices: ['Change d’abord le départ : <code>let n = 1</code>.', '<code>&lt;=</code> veut dire « plus petit ou égal » : <code>n &lt;= 10</code> garde aussi le 10.'],
      solution: 'for (let n = 1; n <= 10; n++) {\n    console.log(n);\n}' },
    { titre: 'De deux en deux',
      consigne: 'Le lapin saute deux marches à la fois. Affiche <samp>0</samp>, <samp>2</samp>, <samp>4</samp>… jusqu’à <samp>20</samp>, en changeant <b>le pas</b> de la boucle.',
      depart: 'for (let marche = 0; marche <= 20; marche++) {\n    console.log(marche);\n}\n',
      controle: `
const r = essai();
exige(compte("for") >= 1 && compte("console.log") === 1, "Utilise une boucle for et un seul console.log.");
exige(r.nombres().join() === "0,2,4,6,8,10,12,14,16,18,20", "Il faut afficher 0, 2, 4... jusqu’à 20, sans les nombres entre les deux.");`,
      indices: ['<code>marche++</code> ajoute 1. Il faut ajouter 2.', 'Remplace <code>marche++</code> par <code>marche = marche + 2</code>.'],
      solution: 'for (let marche = 0; marche <= 20; marche = marche + 2) {\n    console.log(marche);\n}' },
  ],
}
