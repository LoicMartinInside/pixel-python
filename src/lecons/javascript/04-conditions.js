export default {
  id: 'js-conditions',
  titre: 'Entre les accolades',
  resume: 'Si… sinon : if et else',
  code: `let meteo = prompt("Météo ? ");
if (meteo === "pluie") {
    console.log("Parapluie !");
} else {
    console.log("Lunettes !");
}`,
  etapes: [
    { texte: 'JavaScript sait aussi choisir son chemin. Regarde bien les signes : ils ne sont pas les mêmes qu’en Python.',
      scene: { route: { type: 'route', x: 400, y: 220, choix: '' }, pixel: { type: 'robot', x: 120, y: 220, mini: true } } },
    { ligne: 1, texte: '<code>prompt</code> pose une question, comme <code>input</code>. La personne répond « pluie ».',
      scene: { m: { type: 'jeton', x: 120, y: 90, texte: '"pluie"', genre: 'texte' }, ciel: { type: 'pluie', x: 330, y: 70 } } },
    { ligne: 2, texte: 'La question va entre <b>parenthèses</b>. Et pour comparer, il faut <b>trois</b> signes égal : <code>===</code>.',
      scene: { pixel: { x: 335 }, m: { x: 185 } } },
    { ligne: 3, texte: 'Oui ! Pixel fait ce qui se trouve entre les <b>accolades</b> <code>{</code> et <code>}</code>. Elles remplacent les deux-points de Python.',
      scene: { route: { choix: 'oui' }, pixel: { x: 590, y: 100 }, objet: { type: 'parapluie', x: 700, y: 95 } } },
    { ligne: 1, texte: 'On recommence. Cette fois, la réponse est « soleil ».',
      scene: { objet: null, route: { choix: '' }, pixel: { x: 120, y: 220 }, m: { x: 120, texte: '"soleil"' }, ciel: null, soleil: { type: 'soleil', x: 355, y: 70 } } },
    { ligne: 2, texte: 'Est-ce que <code>meteo</code> est égal à "pluie" ? Non.',
      scene: { pixel: { x: 335 }, m: { x: 185 } } },
    { ligne: 5, texte: 'Alors Pixel fait le bloc du <code>else</code>, lui aussi entre accolades.',
      scene: { route: { choix: 'non' }, pixel: { x: 590, y: 340 }, objet2: { type: 'lunettes', x: 700, y: 340 } } },
    { texte: 'En JavaScript, ce sont les accolades qui comptent, pas le décalage. On décale quand même les lignes : c’est plus facile à lire !',
      scene: { pixel: { joie: true } } },
  ],
  missions: [
    { titre: 'Le mot de passe',
      consigne: 'Si le mot de passe est <code>banane</code>, affiche <samp>Bienvenue</samp>. Sinon, affiche <samp>Interdit</samp>.',
      depart: 'let mot = prompt("Mot de passe ? ");\nif (mot === "banane") {\n    console.log("...");\n}\n',
      controle: `
exige(compte("if") >= 1, "Utilise if pour choisir.");
let r = essai(["banane"]);
exige(r.contient("bienvenue") && !r.contient("interdit"), "Avec « banane », il faut afficher Bienvenue, et seulement ça.");
r = essai(["citron"]);
exige(r.contient("interdit") && !r.contient("bienvenue"), "Avec un mauvais mot de passe, il faut afficher Interdit, et seulement ça.");`,
      indices: ['Remplace d’abord les trois petits points.', 'Après l’accolade <code>}</code>, ajoute <code>else {</code>, puis un <code>console.log</code>, puis une dernière accolade <code>}</code>.'],
      solution: 'let mot = prompt("Mot de passe ? ");\nif (mot === "banane") {\n    console.log("Bienvenue");\n} else {\n    console.log("Interdit");\n}' },
    { titre: 'Le grand manège',
      consigne: 'Pour monter dans le manège, il faut mesurer <b>120 cm ou plus</b>. Demande la taille, puis affiche <samp>Monte</samp> ou <samp>Trop petit</samp>. <code>Number</code> transforme la réponse en nombre, comme <code>int</code> en Python.',
      depart: 'let taille = Number(prompt("Ta taille en cm ? "));\n',
      controle: `
exige(compte("if") >= 1, "Utilise if pour choisir.");
for (const t of [150, 121, 90, 119, 120]) {
  const r = essai([t]);
  const [bon, faux] = t >= 120 ? ["Monte", "Trop petit"] : ["Trop petit", "Monte"];
  exige(r.contient(bon) && !r.contient(faux), "Avec une taille de " + t + " cm, il faut afficher « " + bon + " ».");
}`,
      indices: ['« 120 ou plus » s’écrit <code>taille >= 120</code>, entre parenthèses.', 'Commence par <code>if (taille >= 120) {</code> et n’oublie pas de refermer l’accolade avant le <code>else</code>.'],
      solution: 'let taille = Number(prompt("Ta taille en cm ? "));\nif (taille >= 120) {\n    console.log("Monte");\n} else {\n    console.log("Trop petit");\n}' },
    { titre: 'Le thermomètre',
      consigne: 'Trois chemins ! Le <code>elif</code> de Python s’écrit <code>else if</code>. Affiche :<ul><li><samp>Froid</samp> si la température est plus petite que 10</li><li><samp>Bon</samp> si elle est plus petite que 25</li><li><samp>Chaud</samp> sinon</li></ul>',
      depart: 'let temp = Number(prompt("Température ? "));\nif (temp < 10) {\n    console.log("Froid");\n} else if (temp < 25) {\n\n}\n',
      controle: `
exige(compte("if") >= 2, "Il faut trois chemins : if, else if et else.");
for (const [t, mot] of [[0, "Froid"], [9, "Froid"], [10, "Bon"], [18, "Bon"], [25, "Chaud"], [35, "Chaud"]]) {
  const r = essai([t]);
  const trouves = ["Froid", "Bon", "Chaud"].filter((m) => r.contient(m));
  exige(trouves.join() === mot, "À " + t + " degrés, il faut afficher « " + mot + " », et seulement ça.");
}`,
      indices: ['Entre les accolades du <code>else if</code>, ajoute un <code>console.log</code>.', 'Termine avec <code>else { ... }</code> pour tous les autres cas.'],
      solution: 'let temp = Number(prompt("Température ? "));\nif (temp < 10) {\n    console.log("Froid");\n} else if (temp < 25) {\n    console.log("Bon");\n} else {\n    console.log("Chaud");\n}' },
  ],
}
