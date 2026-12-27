// Règles de déblocage. `reussie(id)` dit si une mission est réussie.
export const idMission = (lecon, i) => `${lecon.id}/${i + 1}`

export const reussiesDans = (niveau, reussie) =>
  niveau.lecons.reduce((n, l) => n + l.missions.filter((_, i) => reussie(idMission(l, i))).length, 0)

/** Missions encore à réussir dans le niveau précédent pour ouvrir le niveau `n` (0 = condition remplie). */
export const manque = (niveaux, n, reussie) =>
  n === 0 ? 0 : Math.max(0, niveaux[n].requis - reussiesDans(niveaux[n - 1], reussie))

/** Un niveau est ouvert si sa condition et celles de tous les niveaux d'avant sont remplies. */
export const ouvert = (niveaux, n, reussie) =>
  niveaux.slice(0, n + 1).every((_, k) => manque(niveaux, k, reussie) === 0)

export const nombreOuverts = (niveaux, reussie) =>
  niveaux.filter((_, n) => ouvert(niveaux, n, reussie)).length
