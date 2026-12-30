// Les langages proposés. Ajouter un langage, c'est ajouter ici ses niveaux, ses mots et son ouvrier.
import { lecons, niveaux } from './lecons/index.js'
import { lecons as leconsJs, niveaux as niveauxJs } from './lecons/javascript/index.js'
import { AIDE } from './mots.js'
import { IDEES } from './carnet.js'
import { AIDE as AIDE_JS, IDEES as IDEES_JS } from './javascript/mots.js'

export const LANGAGES = {
  python: {
    id: 'python',
    nom: 'Python',
    niveaux,
    lecons,
    mots: AIDE,
    idees: IDEES,
    commentaire: '#',
    extension: 'py',
    ouvrier: () => new Worker(new URL('./python/ouvrier.js', import.meta.url), { type: 'module' }),
    motsCles: 'from|import|for|in|while|if|elif|else|def|return|and|or|not|with|as|break|True|False',
    ecran: true, // la tortue, l'écran et les fichiers sont disponibles
    bac: {
      id: 'bac-a-sable',
      texte: 'Tu peux dessiner avec la tortue ou inventer un jeu.',
      depart: `# Ici, tu programmes ce que tu veux !
from turtle import *

for i in range(36):
    color("purple")
    forward(120)
    left(170)
`,
    },
  },
  javascript: {
    id: 'javascript',
    nom: 'JavaScript',
    requis: 25, // missions à réussir dans le premier niveau de Python pour l'ouvrir
    niveaux: niveauxJs,
    lecons: leconsJs,
    mots: AIDE_JS,
    idees: IDEES_JS,
    commentaire: '//',
    extension: 'js',
    // Ce nom de fichier compte : electron/main.cjs lui donne ses droits à part.
    ouvrier: () => new Worker(new URL('./javascript/ouvrier-javascript.js', import.meta.url), { type: 'module' }),
    motsCles: 'let|const|if|else|for|of|while|function|return|break|true|false',
    ecran: false,
    bac: {
      id: 'js-bac-a-sable',
      texte: 'Tu peux poser des questions, raconter une histoire ou inventer un quiz.',
      depart: `// Ici, tu programmes ce que tu veux !
let nom = prompt("Ton nom ? ");
console.log("Salut", nom);
console.log("Ton nom contient", nom.length, "lettres");
`,
    },
  },
}
