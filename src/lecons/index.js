import afficher from './01-afficher.js'
import variables from './02-variables.js'
import calculs from './03-calculs.js'
import questions from './04-questions.js'
import conditions from './05-conditions.js'
import boucleFor from './06-boucle-for.js'
import tortue from './07-tortue.js'
import boucleWhile from './08-boucle-while.js'
import listes from './09-listes.js'
import fonctions from './10-fonctions.js'
import grandJeu from './11-grand-jeu.js'
import textes from './12-textes.js'
import decouper from './13-decouper.js'
import entiers from './14-entiers.js'
import chiffres from './15-chiffres.js'
import booleens from './16-booleens.js'
import logique from './17-logique.js'
import grilles from './18-grilles.js'
import hasard from './19-hasard.js'
import dictionnaires from './20-dictionnaires.js'
import motMystere from './21-mot-mystere.js'
import memoire from './22-memoire.js'
import binaire from './23-binaire.js'
import fichiers from './24-fichiers.js'
import tableau from './25-tableau.js'
import ecran from './26-ecran.js'
import pixelart from './27-pixelart.js'
import clavier from './28-clavier.js'
import chrono from './29-chrono.js'
import son from './30-son.js'
import labyrinthe from './31-labyrinthe.js'
import animation from './32-animation.js'
import tempsReel from './33-temps-reel.js'
import collisions from './34-collisions.js'
import duel from './35-duel.js'
import ennemis from './36-ennemis.js'
import sprites from './37-sprites.js'
import defilement from './38-defilement.js'
import serpent from './39-serpent.js'
import ecrans from './40-ecrans.js'
import casseBriques from './41-casse-briques.js'

// L'ordre des niveaux et des leçons est l'ordre du parcours.
// `requis` : nombre de missions à réussir dans le niveau précédent pour ouvrir celui-ci.
// Un niveau sans leçon s'affiche « en préparation ».
export const niveaux = [
  {
    lecons: [
      afficher, variables, calculs, questions, conditions, boucleFor,
      tortue, boucleWhile, listes, fonctions, grandJeu,
    ],
  },
  { requis: 25, lecons: [textes, decouper, entiers, chiffres, booleens, logique, grilles, hasard, dictionnaires, motMystere] },
  { requis: 22, lecons: [memoire, binaire, fichiers, tableau, ecran, pixelart, clavier, chrono, son, labyrinthe] },
  { requis: 22, lecons: [animation, tempsReel, collisions, duel, ennemis, sprites, defilement, serpent, ecrans, casseBriques] },
  { requis: 22, lecons: [] },
]
export const lecons = niveaux.flatMap((n) => n.lecons)
export { idMission } from '../niveaux.js'
