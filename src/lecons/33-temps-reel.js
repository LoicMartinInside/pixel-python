import { PILOTES } from './_pilotes.js'
const r = (x) => [['r', x, 250, 90, 18, 'navy']]
export default {
  id: 'temps',
  titre: 'Aux manettes !',
  resume: 'Garder une touche enfoncée',
  code: `from pixel import *

x = 170
while True:
    effacer()
    rectangle(x, 270, 60, 12, "navy")
    pause(0.03)
    if appuyee("droite"):
        x = x + 8`,
  etapes: [
    { texte: '<code>touche()</code> <b>arrête</b> le programme jusqu’à ce qu’on appuie. Dans un jeu animé, tout se figerait ! Il nous faut autre chose.',
      scene: { k: { type: 'clavier', x: 150, y: 260 }, t: { type: 'toile', x: 560, y: 220, formes: r(100) } } },
    { ligne: 8, texte: '<code>appuyee("droite")</code> répond tout de suite <b>vrai</b> ou <b>faux</b> : la touche est-elle enfoncée en ce moment ?',
      scene: { q: { type: 'question', x: 150, y: 90, texte: 'droite ?', reponse: 'non' } } },
    { ligne: 7, texte: 'Personne n’appuie : la raquette ne bouge pas, mais la boucle continue de tourner.', scene: {} },
    { ligne: 9, texte: 'La touche est enfoncée : la raquette avance de 8.',
      scene: { k: { active: 'droite' }, q: { reponse: 'oui' }, t: { formes: r(140) } } },
    { ligne: 9, texte: 'Tant qu’on garde le doigt dessus, elle avance encore à chaque image. Ça glisse !', scene: { t: { formes: r(220) } } },
    { ligne: 8, texte: 'On relâche : elle s’arrête aussitôt.', scene: { k: { active: null }, q: { reponse: 'non' } } },
  ],
  missions: [
    { titre: 'La raquette', ecran: true,
      consigne: 'Une raquette de 60 sur 12 est posée au point (170, 270). Elle va à droite et à gauche de <b>8</b> par image quand on garde la flèche enfoncée. Elle ne <b>sort jamais</b> de l’écran.',
      depart: 'from pixel import *\n\nx = 170\n',
      controle: PILOTES + `
def positions(appuis, n=80):
    im = film(essai(images=n, appuis=appuis), n)
    exige(all(raquette(i) for i in im), "Je ne vois pas la raquette. Dessine un rectangle à y = 270 à chaque image.")
    return [raquette(i)["x"] for i in im]
exige(compte("appuyee") >= 2, "Utilise appuyee pour la flèche droite et pour la flèche gauche.")
exige(set(positions([])) == {170}, "Sans toucher au clavier, la raquette doit rester à x = 170.")
d = positions([["droite"]] * 80)
exige(d[10] > d[5] > d[1], "La raquette ne va pas à droite quand la flèche droite est enfoncée.")
exige(d[6] - d[5] == 8, f"La raquette doit avancer de 8 par image, pas de {d[6] - d[5]}.")
exige(max(d) <= 341, "La raquette sort de l'écran à droite. Elle mesure 60 : où doit-elle s'arrêter ?")
exige(max(d) >= 325, "La raquette s'arrête trop tôt : elle doit aller jusqu'au bord droit.")
g = positions([["gauche"]] * 80)
exige(g[10] < g[5], "La raquette ne va pas à gauche quand la flèche gauche est enfoncée.")
exige(min(g) >= -1, "La raquette sort de l'écran à gauche.")
exige(min(g) <= 15, "La raquette s'arrête trop tôt : elle doit aller jusqu'au bord gauche.")`,
      indices: ['On avance seulement si la touche est enfoncée <b>et</b> s’il reste de la place.', 'Le bord droit de la raquette est à <code>x + 60</code>. Il reste de la place si <code>x < 336</code>.', 'À gauche, il reste de la place si <code>x > 8</code>.'],
      solution: 'from pixel import *\n\nx = 170\nwhile True:\n    effacer()\n    rectangle(x, 270, 60, 12, "navy")\n    pause(0.03)\n    if appuyee("droite") and x < 336:\n        x = x + 8\n    if appuyee("gauche") and x > 8:\n        x = x - 8' },
    { titre: 'La soucoupe volante', ecran: true,
      consigne: 'Une soucoupe (un <code>cercle</code>) part de (200, 150) et vole dans les quatre directions, de <b>5</b> par image. Si on garde <b>deux flèches</b> enfoncées, elle va en diagonale !',
      depart: 'from pixel import *\n\nx = 200\ny = 150\n',
      controle: PILOTES + `
def fin(*touches):
    im = film(essai(images=12, appuis=[touches] * 12), 12)
    exige(all(rond(i) for i in im), "Je ne vois pas de cercle à chaque image.")
    a, c = rond(im[1]), rond(im[11])
    return round(c["x"] - a["x"]), round(c["y"] - a["y"])
exige(fin() == (0, 0), "Sans toucher au clavier, la soucoupe ne doit pas bouger.")
for t, but in [("droite", (50, 0)), ("gauche", (-50, 0)), ("haut", (0, -50)), ("bas", (0, 50))]:
    exige(fin(t) == but, f"En gardant « {t} » pendant 10 images, la soucoupe devrait bouger de {but}, mais elle bouge de {fin(t)}.")
for a, c, but in [("droite", "haut", (50, -50)), ("gauche", "bas", (-50, 50))]:
    exige(fin(a, c) == but, f"Avec « {a} » et « {c} » ensemble, elle doit aller en diagonale. As-tu utilisé elif ? Il ne regarde qu'une seule touche.")`,
      indices: ['Il faut quatre <code>if</code>, un par flèche.', 'N’utilise pas <code>elif</code> : dès qu’une condition est vraie, il ignore les suivantes.'],
      solution: 'from pixel import *\n\nx = 200\ny = 150\nwhile True:\n    effacer()\n    cercle(x, y, 18, "purple")\n    pause(0.03)\n    if appuyee("droite"):\n        x = x + 5\n    if appuyee("gauche"):\n        x = x - 5\n    if appuyee("haut"):\n        y = y - 5\n    if appuyee("bas"):\n        y = y + 5' },
    { titre: 'Énigme : le saut', ecran: true,
      consigne: 'Un héros (un <code>cercle</code>) attend au sol, en (200, 250). Avec <b>espace</b>, il saute ! Au départ du saut, sa vitesse <code>vy</code> vaut <b>-12</b>. À chaque image, <code>y</code> change de <code>vy</code>, puis la gravité <b>ajoute 1</b> à <code>vy</code>. Au sol, il s’arrête. Il ne peut <b>pas sauter en l’air</b>.',
      depart: 'from pixel import *\n\ny = 250\nvy = 0\n',
      controle: PILOTES + `
def ys(appuis):
    im = film(essai(images=60, appuis=appuis), 60)
    exige(all(rond(i) for i in im), "Je ne vois pas de cercle à chaque image.")
    return [rond(i)["y"] for i in im]
exige(all(y == 250 for y in ys([])), "Sans toucher au clavier, le héros doit rester au sol, à y = 250. La gravité ne doit pas le faire passer à travers !")
s = ys([[], [], [], ["espace"]])
haut = min(s)
exige(haut < 230, "Avec espace, le héros doit sauter.")
exige(150 <= haut <= 190, f"Le héros monte jusqu'à y = {haut}. Avec vy = -12 et une gravité de 1, il devrait monter vers 172.")
exige(max(s) <= 250, "Le héros passe sous le sol en retombant. Remets y à 250.")
exige(s[-1] == 250 and s[-10] == 250, "Après son saut, le héros doit retomber et rester au sol, à y = 250.")
exige(min(ys([["espace"]] * 60)) >= haut - 1, "En gardant espace enfoncé, le héros saute en l'air. Il ne peut sauter que s'il est au sol.")`,
      indices: ['On saute seulement si <code>appuyee("espace") and y == 250</code>.', 'À chaque image : <code>y = y + vy</code>, puis <code>vy = vy + 1</code>.', 'Si <code>y</code> atteint ou dépasse 250, remets <code>y</code> à 250 et <code>vy</code> à 0.'],
      solution: 'from pixel import *\n\ny = 250\nvy = 0\nwhile True:\n    effacer()\n    rectangle(0, 270, 400, 30, "green")\n    cercle(200, y, 20, "red")\n    pause(0.03)\n    if appuyee("espace") and y == 250:\n        vy = -12\n    y = y + vy\n    vy = vy + 1\n    if y >= 250:\n        y = 250\n        vy = 0' },
  ],
}
