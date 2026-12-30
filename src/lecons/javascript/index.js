// Le parcours JavaScript. Les identifiants commencent par « js- » : la progression est commune à tous les langages.
import afficher from './01-afficher.js'
import variables from './02-variables.js'
import calculs from './03-calculs.js'
import conditions from './04-conditions.js'
import boucleFor from './05-boucle-for.js'
import boucleWhile from './06-boucle-while.js'
import listes from './07-listes.js'
import fonctions from './08-fonctions.js'
import grandJeu from './09-grand-jeu.js'

export const niveaux = [{ lecons: [afficher, variables, calculs, conditions, boucleFor, boucleWhile, listes, fonctions, grandJeu] }]
export const lecons = niveaux.flatMap((n) => n.lecons)
