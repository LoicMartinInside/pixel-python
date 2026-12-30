// Les mots de JavaScript expliqués à l'enfant : complétion de l'éditeur et collection du carnet.
// [mot, ce qui est inséré, explication]
export const AIDE = [
  ['console.log', 'console.log($0);', 'Affiche quelque chose à l’écran.'],
  ['prompt', 'prompt("$1")', 'Pose une question et attend la réponse. La réponse est un texte.'],
  ['let', 'let ${1:nom} = $0;', 'Crée une variable. On l’écrit une seule fois par variable.'],
  ['const', 'const ${1:nom} = $0;', 'Crée une boîte dont le contenu ne changera jamais.'],
  ['Number', 'Number($0)', 'Transforme un texte en nombre.'],
  ['String', 'String($0)', 'Transforme un nombre en texte.'],
  ['if', 'if ($1) {\n    $0\n}', 'Fait le bloc entre accolades seulement si la condition est vraie.'],
  ['else', 'else {\n    $0\n}', '« Sinon » : fait le bloc dans tous les autres cas.'],
  ['for', 'for (let ${1:tour} = 0; ${1:tour} < ${2:3}; ${1:tour}++) {\n    $0\n}', 'Répète le bloc entre accolades, en comptant les tours.'],
  ['of', 'of ', 'Dans une boucle for, visite chaque élément d’une liste : for (let nom of liste)'],
  ['while', 'while ($1) {\n    $0\n}', 'Répète le bloc entre accolades tant que la condition est vraie.'],
  ['function', 'function ${1:nom}($2) {\n    $0\n}', 'Fabrique une nouvelle fonction.'],
  ['return', 'return $0;', 'Renvoie le résultat de la fonction.'],
  ['break', 'break;', 'Sort tout de suite de la boucle.'],
  ['true', 'true', 'Vrai.'],
  ['false', 'false', 'Faux.'],
  ['length', 'length', 'Compte les lettres d’un texte ou les éléments d’une liste. Exemple : mot.length'],
  ['push', 'push($0)', 'Ajoute un élément à la fin d’une liste.'],
  ['Math.random', 'Math.random()', 'Tire un nombre au hasard entre 0 et 1, avec une virgule.'],
  ['Math.floor', 'Math.floor($0)', 'Enlève ce qui dépasse après la virgule. 13.5 devient 13.'],
  ['toUpperCase', 'toUpperCase()', 'Donne le texte en majuscules.'],
  ['repeat', 'repeat($0)', 'Répète un texte plusieurs fois. Exemple : "ha".repeat(3)'],
]

// Des expériences à tenter (voir IDEES dans src/carnet.js).
export const IDEES = [
  { mots: [], question: 'Que se passe-t-il si tu écris <code>console.log("ha".repeat(50));</code> ?', exemple: 'console.log("ha".repeat(50));' },
  { mots: ['console.log'], question: 'En JavaScript, que donne <code>"5" + 3</code> ? Et <code>"5" * 3</code> ? Compare avec Python.', exemple: 'console.log("5" + 3);\nconsole.log("5" * 3);' },
  { mots: ['let'], question: 'Jusqu’où JavaScript sait-il compter ? Essaie <code>console.log(9 ** 99);</code>, puis <code>9 ** 999</code>.', exemple: 'console.log(9 ** 99);\nconsole.log(9 ** 999);' },
  { mots: ['prompt', 'if'], question: 'Et si l’ordinateur devenait grognon quand on répond un mot de moins de 3 lettres ?', exemple: 'let mot = prompt("? ");\nif (mot.length < 3) {\n    console.log("Pfff");\n}' },
  { mots: ['prompt', 'else'], question: 'Et si ton programme racontait une histoire dont on choisit la suite ?', exemple: 'let choix = prompt("Gauche ou droite ? ");\nif (choix === "gauche") {\n    console.log("Un dragon !");\n} else {\n    console.log("Un trésor !");\n}' },
  { mots: ['for', 'repeat'], question: 'Et si tu dessinais un sapin avec une boucle ? Essaie <code>console.log("*".repeat(n));</code> à chaque tour.', exemple: 'for (let n = 1; n < 8; n++) {\n    console.log("*".repeat(n));\n}' },
  { mots: ['push', 'prompt', 'while'], question: 'Et si ton programme notait une liste de courses, jusqu’à ce qu’on réponde « fini » ?', exemple: 'let courses = [];\nlet mot = prompt("? ");\nwhile (mot !== "fini") {\n    courses.push(mot);\n    mot = prompt("? ");\n}\nconsole.log(courses);' },
  { mots: ['Math.random', 'length'], question: 'Et si l’ordinateur inventait des phrases, en piochant un animal et un verbe au hasard ?', exemple: 'let animaux = ["Le chat", "Le lion"];\nconsole.log(animaux[Math.floor(Math.random() * animaux.length)], "danse");' },
]
