// Progression gardée sur l'ordinateur (stockage local de l'application).
const CLE = 'pixel-python'

// Mode démonstration : tout est ouvert, et rien n'est gardé après la fermeture.
export const demo = new URLSearchParams(location.search).has('demo')
const reserve = demo ? sessionStorage : localStorage
let donnees = { codes: {}, reussies: {}, vues: {}, fichiers: {}, carnet: null }
try {
  donnees = { ...donnees, ...JSON.parse(reserve.getItem(CLE) ?? '{}') }
} catch {
  /* sauvegarde illisible : on repart de zéro */
}
const garder = () => reserve.setItem(CLE, JSON.stringify(donnees))

export const progres = {
  garder,
  // Le carnet de Python garde sa place d'origine : les anciennes sauvegardes restent valables.
  carnetDe: (langage) => (langage === 'python' ? donnees.carnet : donnees.carnets?.[langage]),
  poserCarnetDe(langage, carnet) {
    if (langage === 'python') donnees.carnet = carnet
    else donnees.carnets = { ...donnees.carnets, [langage]: carnet }
    garder()
  },
  langage: () => donnees.langage ?? 'python',
  choisirLangage(langage) { donnees.langage = langage; garder() },
  code: (id) => donnees.codes[id],
  garderCode(id, code) { donnees.codes[id] = code; garder() },
  reussie: (id) => !!donnees.reussies[id],
  marquerReussie(id) { donnees.reussies[id] = true; garder() },
  vue: (id) => !!donnees.vues[id],
  marquerVue(id) { donnees.vues[id] = true; garder() },
  // L'espace protégé : les fichiers écrits par les programmes de l'enfant ({ nom: texte }).
  fichiers: () => donnees.fichiers,
  garderFichiers(fichiers) { donnees.fichiers = fichiers; garder() },
}
