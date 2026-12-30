// Le parcours JavaScript. Les identifiants commencent par « js- » : la progression est commune à tous les langages.
import afficher from './01-afficher.js'
import variables from './02-variables.js'
import conditions from './03-conditions.js'

export const niveaux = [{ lecons: [afficher, variables, conditions] }]
export const lecons = niveaux.flatMap((n) => n.lecons)
