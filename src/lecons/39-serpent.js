const carre = (c, l, coul = 'green') => ['r', c * 40, l * 40, 37, 37, coul]
const OUTILS = `
def cases(image, couleur="green"):
    return {(round(a["x"] // 20), round(a["y"] // 20)) for a in image if a["t"] == "rect" and a["couleur"] == couleur}
def film(r, n=2):
    exige(len(r.images) >= n, "Ton jeu ne tourne pas. Il faut une boucle avec effacer(), le dessin, puis pause(0.15).")
    return r.images
def tetes(im):
    "Case nouvelle à chaque image : c'est la tête."
    return [next(iter(cases(b) - cases(a)), None) for a, b in zip(im, im[1:])]
`
const boucle = (milieu, perdu = '') => `while True:
    effacer()
    for c in corps:
        rectangle(c[0] * 20, c[1] * 20, 18, 18, "green")
${milieu.dessin ?? ''}    pause(0.15)
    if appuyee("droite"):
        dx = 1
        dy = 0
    if appuyee("gauche"):
        dx = -1
        dy = 0
    if appuyee("haut"):
        dx = 0
        dy = -1
    if appuyee("bas"):
        dx = 0
        dy = 1
    tete = [corps[0][0] + dx, corps[0][1] + dy]
${perdu}    corps.insert(0, tete)
${milieu.fin}`
const POMME = {
  dessin: '    rectangle(pomme[0] * 20, pomme[1] * 20, 18, 18, "red")\n',
  fin: '    if tete == pomme:\n        score = score + 1\n        bip("do2")\n        pomme = [randint(0, 19), randint(0, 14)]\n    else:\n        corps.pop()',
}
export default {
  id: 'serpent',
  titre: 'Le serpent',
  resume: 'Ton jeu Snake',
  code: `corps = [[3, 2], [2, 2], [1, 2]]
dx = 1
dy = 0

tete = [corps[0][0] + dx,
        corps[0][1] + dy]
corps.insert(0, tete)
corps.pop()`,
  etapes: [
    { texte: 'Snake est un des jeux les plus célèbres du monde. Un serpent avance, mange des pommes et s’allonge. Comment le programmer ?',
      scene: { t: { type: 'toile', x: 400, y: 220, formes: [carre(3, 2), carre(2, 2), carre(1, 2), ['c', 300, 100, 16, 'red']] } } },
    { ligne: 1, texte: 'Le corps est une liste de cases <code>[colonne, ligne]</code>. La <b>tête</b> est la première, <code>corps[0]</code>.',
      scene: { t: { formes: [carre(3, 2, 'orange'), carre(2, 2), carre(1, 2)] } } },
    { ligne: 2, texte: '<code>dx</code> et <code>dy</code> donnent la direction. Ici, 1 case vers la droite et 0 vers le bas.', scene: {} },
    { ligne: 5, texte: 'On calcule la case <b>devant</b> la tête.', scene: { t: { formes: [carre(4, 2, '#ffe0b0'), carre(3, 2, 'orange'), carre(2, 2), carre(1, 2)] } } },
    { ligne: 7, texte: '<code>corps.insert(0, tete)</code> ajoute cette case au <b>début</b> de la liste : c’est la nouvelle tête.',
      scene: { t: { formes: [carre(4, 2, 'orange'), carre(3, 2), carre(2, 2), carre(1, 2)] } } },
    { ligne: 8, texte: '<code>corps.pop()</code> enlève la <b>dernière</b> case : le bout de la queue. Le serpent a avancé, sans qu’on touche au milieu. Malin !',
      scene: { t: { formes: [carre(4, 2, 'orange'), carre(3, 2), carre(2, 2)] } } },
    { texte: 'Et pour grandir ? Il suffit de <b>ne pas enlever la queue</b> quand il mange une pomme. L’écran fera 20 colonnes et 15 lignes, avec des cases de 20.', scene: {} },
  ],
  missions: [
    { titre: 'Le serpent avance', ecran: true,
      consigne: 'Dessine le serpent avec des <code>rectangle</code> <code>"green"</code> : la case (c, l) commence au point (c × 20, l × 20). Il avance d’<b>une case par image</b>, tout seul, et <b>tourne</b> avec les quatre flèches. Utilise <code>pause(0.15)</code>.',
      depart: 'from pixel import *\n\ncorps = [[5, 7], [4, 7], [3, 7]]\ndx = 1\ndy = 0\n',
      controle: OUTILS + `
im = film(essai(images=8), 8)
exige(all(len(cases(i)) == 3 for i in im), "Le serpent doit toujours avoir 3 cases « green ». Pense à effacer, et à enlever le bout de la queue.")
exige(cases(im[0]) <= {(3, 7), (4, 7), (5, 7), (6, 7)}, "Le serpent doit partir des cases (5, 7), (4, 7) et (3, 7).")
t = tetes(im)
exige(None not in t, "Le serpent doit avancer d'une case à chaque image.")
exige(all(b[0] - a[0] == 1 and b[1] == a[1] for a, b in zip(t, t[1:])), "Sans toucher au clavier, le serpent doit avancer vers la droite, une case à la fois.")
for touche, but in [("bas", (0, 1)), ("haut", (0, -1))]:
    t = tetes(film(essai(images=8, appuis=[[], [touche]]), 8))
    exige(None not in t and (t[-1][0] - t[-2][0], t[-1][1] - t[-2][1]) == but, f"Après un appui sur « {touche} », le serpent doit continuer dans cette direction, même si on relâche.")
t = tetes(film(essai(images=10, appuis=[[], ["bas"], [], ["gauche"]]), 10))
exige(None not in t and t[-1][0] - t[-2][0] == -1, "Après « bas » puis « gauche », le serpent doit aller à gauche.")
t = tetes(film(essai(images=10, appuis=[[], ["bas"], [], ["droite"]]), 10))
exige(None not in t and t[-1][0] - t[-2][0] == 1, "Après « bas » puis « droite », le serpent doit aller à droite.")`,
      indices: ['Dans la boucle : efface, dessine chaque case, fais la pause, lis les touches, puis avance.', 'Une flèche change seulement la direction. Pour « bas » : <code>dx = 0</code> et <code>dy = 1</code>.', 'Pour avancer, reprends les lignes de l’animation : nouvelle tête, <code>insert</code>, puis <code>pop</code>.'],
      solution: 'from pixel import *\n\ncorps = [[5, 7], [4, 7], [3, 7]]\ndx = 1\ndy = 0\n' + boucle({ fin: '    corps.pop()' }) },
    { titre: 'Les pommes', ecran: true,
      consigne: 'Dessine la pomme : une case <code>"red"</code>. Quand la tête est <b>sur la pomme</b>, le serpent <b>grandit d’une case</b>, <code>score</code> gagne 1, et la pomme part au hasard : <code>randint(0, 19)</code>, puis <code>randint(0, 14)</code>.',
      depart: 'from pixel import *\nfrom random import randint\n\ncorps = [[5, 7], [4, 7], [3, 7]]\ndx = 1\ndy = 0\npomme = [10, 7]\nscore = 0\n',
      controle: OUTILS + `
exige(compte("randint") >= 2, "La pomme doit partir au hasard : utilise randint deux fois.")
r = essai(images=3, hasard=[2, 2])
im = film(r, 3)
exige(cases(im[0], "red") == {(10, 7)}, "Je ne vois pas la pomme « red » dans la case (10, 7).")
exige(len(cases(im[2])) == 3 and r.variables.get("score") == 0, "Avant de manger, le serpent garde 3 cases et le score vaut 0.")
r = essai(images=12, hasard=[2, 2])
exige(r.variables.get("score") == 1, f"Le serpent est passé sur la pomme : score devrait valoir 1, pas {r.variables.get('score')}.")
exige(cases(r.images[-1], "red") == {(2, 2)}, "Une fois mangée, la pomme doit partir dans la case tirée au sort.")
exige(len(cases(r.images[-1])) == 4, f"Après une pomme, le serpent doit avoir 4 cases, pas {len(cases(r.images[-1]))}.")
r = essai(images=14, hasard=[13, 7, 2, 2])
exige(len(cases(r.images[-1])) == 5 and r.variables.get("score") == 2, "Après deux pommes, le serpent doit avoir 5 cases et le score valoir 2.")`,
      indices: ['On peut comparer deux cases entières : <code>if tete == pomme:</code>', 'Pour grandir, n’enlève pas la queue. Mets donc <code>corps.pop()</code> dans le <code>else</code>.'],
      solution: 'from pixel import *\nfrom random import randint\n\ncorps = [[5, 7], [4, 7], [3, 7]]\ndx = 1\ndy = 0\npomme = [10, 7]\nscore = 0\n' + boucle(POMME) },
    { titre: 'Fin de partie', ecran: true,
      consigne: 'Termine ton Snake ! Le serpent meurt s’il <b>sort de l’écran</b> ou s’il <b>se mord</b>. Affiche alors <samp>Perdu</samp> avec le score, et arrête la boucle. Pour l’entraînement, il commence avec 5 cases.',
      depart: 'from pixel import *\nfrom random import randint\n\ncorps = [[5, 7], [4, 7], [3, 7], [2, 7], [1, 7]]\ndx = 1\ndy = 0\npomme = [10, 3]\nscore = 0\n',
      controle: OUTILS + `
r = essai(images=12, hasard=[2, 2])
film(r, 12)
exige(not r.montre("perdu"), "Le serpent avance tout droit au milieu de l'écran : il n'a pas encore perdu.")
for touche, mur in [(None, "de droite"), ("bas", "du bas"), ("haut", "du haut")]:
    r = essai(images=60, appuis=[[], [touche]] if touche else [], hasard=[2, 2])
    exige(r.montre("perdu"), f"Le serpent est sorti par le bord {mur} : il faut afficher Perdu.")
    exige(len(r.images) < 59, "Après Perdu, la partie doit s'arrêter.")
    exige(all(0 <= c <= 19 and 0 <= l <= 14 for i in r.images for c, l in cases(i)), f"Le serpent est dessiné en dehors de l'écran, au bord {mur}. Vérifie la nouvelle tête avant de l'ajouter.")
r = essai(images=60, appuis=[[], ["bas"], ["gauche"]], hasard=[2, 2])
exige(r.montre("perdu"), "Le serpent est sorti par le bord de gauche : il faut afficher Perdu.")
r = essai(images=14, appuis=[[], ["bas"], ["gauche"], ["haut"]], hasard=[2, 2])
exige(r.montre("perdu") and len(r.images) < 8, "Le serpent s'est mordu, mais il continue. La nouvelle tête est-elle déjà dans son corps ?")
r = essai(images=12, appuis=[[], ["bas"], [], [], ["gauche"]], hasard=[2, 2])
exige(not r.montre("perdu") or len(r.images) > 8, "Le serpent a tourné sans se mordre, mais il a perdu quand même.")`,
      indices: ['Vérifie la nouvelle tête <b>avant</b> de l’ajouter au corps.', 'Dehors : <code>tete[0] < 0 or tete[0] > 19 or tete[1] < 0 or tete[1] > 14</code>', '<code>if tete in corps:</code> dit si le serpent se mord. Ensuite : <code>print</code>, puis <code>break</code>.'],
      solution: 'from pixel import *\nfrom random import randint\n\ncorps = [[5, 7], [4, 7], [3, 7], [2, 7], [1, 7]]\ndx = 1\ndy = 0\npomme = [10, 3]\nscore = 0\n' + boucle(POMME, '    dehors = tete[0] < 0 or tete[0] > 19 or tete[1] < 0 or tete[1] > 14\n    if dehors or tete in corps:\n        note("do", 0.5)\n        print("Perdu ! Score :", score)\n        break\n') },
  ],
}
