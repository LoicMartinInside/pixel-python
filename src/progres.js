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
  toutesReussies: () => Object.keys(donnees.reussies),
  nombreVues: () => Object.keys(donnees.vues).length,
  carnet: () => donnees.carnet,
  poserCarnet(carnet) { donnees.carnet = carnet; garder() },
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
