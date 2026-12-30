export default {
  id: 'js-boucle-while',
  titre: 'Tant que ça dure',
  resume: 'La boucle while',
  code: `let compteur = 3;
while (compteur > 0) {
    console.log(compteur);
    compteur--;
}
console.log("Décollage !");`,
  etapes: [
    { texte: '<code>while</code> existe aussi en JavaScript, et veut toujours dire « <b>tant que</b> ». Seuls les signes changent.',
      scene: { fusee: { type: 'fusee', x: 620, y: 260 } } },
    { ligne: 1, texte: 'On prépare le compte à rebours : 3 dans la boîte <code>compteur</code>.',
      scene: { boite: { type: 'boite', x: 150, y: 290, nom: 'compteur', valeur: '3' } } },
    { ligne: 2, texte: 'La question est entre parenthèses. 3 &gt; 0, oui : on entre dans les accolades.',
      scene: { q: { type: 'question', x: 350, y: 110, texte: '3 > 0 ?', reponse: 'oui' } } },
    { ligne: 3, texte: 'On affiche 3.', scene: { ecran: { type: 'ecran', x: 390, y: 300, lignes: ['3'], mini: true } } },
    { ligne: 4, texte: '<code>compteur--</code> enlève 1 à la boîte. C’est le contraire de <code>++</code>.', scene: { boite: { valeur: '2' } } },
    { ligne: 2, texte: 'On remonte et on repose la question. 2 &gt; 0 ? Oui, on continue.', scene: { q: { texte: '2 > 0 ?' } } },
    { ligne: 4, texte: 'On affiche 2, et le compteur passe à 1.', scene: { ecran: { lignes: ['3', '2'] }, boite: { valeur: '1' } } },
    { ligne: 4, texte: '1 &gt; 0 ? Oui. On affiche 1, et le compteur passe à 0.', scene: { q: { texte: '1 > 0 ?' }, ecran: { lignes: ['3', '2', '1'] }, boite: { valeur: '0' } } },
    { ligne: 2, texte: '0 &gt; 0 ? <b>Non !</b> La boucle s’arrête.', scene: { q: { texte: '0 > 0 ?', reponse: 'non' }, fusee: { feu: true } } },
    { ligne: 6, texte: 'Décollage ! Si on oublie <code>compteur--</code>, la boucle ne s’arrête jamais. Heureusement, il y a le bouton <b>Stop</b>.',
      scene: { q: null, ecran: { lignes: ['3', '2', '1', 'Décollage !'] }, fusee: { y: -160, feu: true } } },
  ],
  missions: [
    { titre: 'La batterie',
      consigne: 'La batterie du robot est à <b>100</b>. Elle perd <b>20</b> à chaque tour. Affiche-la <b>tant qu’elle</b> est plus grande que 0 (100, 80, 60, 40, 20), puis affiche <samp>Dodo</samp>.',
      depart: 'let batterie = 100;\nwhile (batterie > 0) {\n    console.log(batterie);\n    batterie = batterie - 50;\n}\n',
      controle: `
exige(compte("while") >= 1, "Utilise une boucle while.");
const r = essai();
exige(r.nombres().join() === "100,80,60,40,20", "Il faut afficher 100, 80, 60, 40, puis 20.");
exige(simple(r.lignes.at(-1)).includes("dodo"), "La dernière ligne doit être « Dodo ».");
exige(simple(r.texte).split("dodo").length === 2, "« Dodo » ne doit s’afficher qu’une fois : mets-le après l’accolade }.");`,
      indices: ['De combien la batterie doit-elle baisser à chaque tour ?', 'Le <code>console.log("Dodo");</code> se met à la fin, après l’accolade <code>}</code>.'],
      solution: 'let batterie = 100;\nwhile (batterie > 0) {\n    console.log(batterie);\n    batterie = batterie - 20;\n}\nconsole.log("Dodo");' },
    { titre: 'Le mot magique',
      consigne: 'Redemande le mot magique <b>tant que</b> la réponse n’est pas <code>sésame</code>. Ensuite, affiche <samp>La porte s\'ouvre</samp>. <br><code>!==</code> veut dire « différent de ».',
      depart: 'let mot = prompt("Mot magique ? ");\nwhile (mot !== "sésame") {\n    console.log("Non !");\n}\n',
      controle: `
exige(compte("while") >= 1, "Utilise une boucle while.");
exige(compte("prompt") >= 1, "Il faut poser la question avec prompt.");
let r = essai(["sésame"]);
exige(r.contient("la porte s'ouvre"), "Avec le bon mot, il faut afficher « La porte s'ouvre ».");
exige(dansBoucle("prompt"), "Dans la boucle, il faut redemander le mot. Sinon elle ne s’arrête jamais !");
r = essai(["citrouille", "salade", "sésame"]);
exige(simple(r.lignes.at(-1)).includes("la porte s'ouvre"), "Après deux erreurs puis le bon mot, la porte doit s’ouvrir.");
exige(simple(r.texte).split("la porte s'ouvre").length === 2, "La porte ne doit s’ouvrir qu’une seule fois, après la boucle.");`,
      indices: ['Il faut reposer la question <b>dans</b> la boucle, entre les accolades.', 'Dans la boucle : <code>mot = prompt("Mot magique ? ");</code>, sans <code>let</code>, car la boîte existe déjà.'],
      solution: 'let mot = prompt("Mot magique ? ");\nwhile (mot !== "sésame") {\n    console.log("Non !");\n    mot = prompt("Mot magique ? ");\n}\nconsole.log("La porte s\'ouvre");' },
    { titre: 'La plante géante',
      consigne: 'Une plante mesure <b>1 cm</b>, et sa taille <b>double</b> chaque jour. Au bout de combien de jours dépasse-t-elle <b>1000 cm</b> ? Compte dans la variable <code>jours</code>, puis affiche-la.',
      depart: 'let taille = 1;\nlet jours = 0;\nwhile (taille <= 1000) {\n    taille = taille * 2;\n}\n',
      controle: `
exige(compte("while") >= 1, "Utilise une boucle while.");
const r = essai();
exige(r.variables.jours === 10, "La variable jours n’a pas la bonne valeur. Ajoute 1 à chaque tour de boucle.");
exige(r.nombres().includes(10), "Le compte est bon ! Affiche maintenant la variable jours.");`,
      indices: ['À chaque tour, un jour passe : <code>jours++;</code>', 'Le <code>console.log(jours);</code> se met après l’accolade <code>}</code>.'],
      solution: 'let taille = 1;\nlet jours = 0;\nwhile (taille <= 1000) {\n    taille = taille * 2;\n    jours++;\n}\nconsole.log(jours);' },
  ],
}
