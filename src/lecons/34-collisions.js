import { PILOTES } from './_pilotes.js'
const boite = ['r', 160, 90, 160, 110, '#7a6ff0']
const point = (x, y) => ['c', x, y, 10, 'red']
export default {
  id: 'collisions',
  titre: 'Boum !',
  resume: 'Détecter les collisions',
  code: `def dedans(px, py, x, y, l, h):
    return (px > x and px < x + l
            and py > y and py < y + h)

if dedans(200, 150, 160, 90, 160, 110):
    print("Boum !")`,
  etapes: [
    { texte: 'L’ordinateur ne « voit » pas que deux objets se touchent. Il faut le <b>calculer</b> avec leurs coordonnées. On appelle ça une collision.',
      scene: { t: { type: 'toile', x: 300, y: 220, formes: [boite, point(60, 150)] } } },
    { ligne: 1, texte: 'Cette fonction dit si le point <code>px, py</code> est dans un rectangle. Le rectangle commence en <code>x, y</code> et mesure <code>l</code> sur <code>h</code>.', scene: {} },
    { ligne: 2, texte: 'D’abord x : le point est-il entre le bord gauche, <code>x</code>, et le bord droit, <code>x + l</code> ? Ici, non : il est trop à gauche.',
      scene: { q1: { type: 'question', x: 650, y: 130, texte: 'x : dedans ?', reponse: 'non' } } },
    { ligne: 2, texte: 'Avançons le point. Cette fois, x est bon…', scene: { t: { formes: [boite, point(200, 260)] }, q1: { reponse: 'oui' } } },
    { ligne: 3, texte: '… mais y ne va pas : il est trop bas. Il faut que <b>les deux</b> soient bons.',
      scene: { q2: { type: 'question', x: 650, y: 260, texte: 'y : dedans ?', reponse: 'non' } } },
    { ligne: 6, texte: 'x et y sont bons tous les deux : boum !', scene: { t: { formes: [boite, point(200, 150)] }, q2: { reponse: 'oui' } } },
    { texte: 'Pour deux ronds, on regarde si leurs centres sont proches : <code>abs(x1 - x2) < 30 and abs(y1 - y2) < 30</code>. <code>abs</code> donne l’écart, sans signe moins. Et pour le bruit, <code>bip("do")</code> joue un son <b>sans arrêter</b> le jeu.',
      scene: { q1: null, q2: null, t: { formes: [['c', 180, 150, 30, 'red'], ['c', 225, 150, 25, 'gold']] } } },
  ],
  missions: [
    { titre: 'Dedans ou dehors ?',
      consigne: 'Écris la fonction <code>dedans(px, py, x, y, l, h)</code>. Elle <b>renvoie</b> <code>True</code> si le point est dans le rectangle, et <code>False</code> sinon. Essaie de l’écrire sans regarder l’animation !',
      depart: 'def dedans(px, py, x, y, l, h):\n',
      controle: `
r = essai()
f = r.variables.get("dedans")
exige(callable(f), "Je ne trouve pas la fonction dedans.")
exige(f(50, 50, 10, 10, 100, 100) is not None, "Ta fonction doit renvoyer une réponse avec return.")
for args, but, ou in [((50, 50, 10, 10, 100, 100), True, "au milieu"), ((5, 50, 10, 10, 100, 100), False, "trop à gauche"), ((120, 50, 10, 10, 100, 100), False, "trop à droite"),
                      ((50, 5, 10, 10, 100, 100), False, "trop haut"), ((50, 150, 10, 10, 100, 100), False, "trop bas"), ((230, 105, 200, 100, 60, 12), True, "au milieu"), ((230, 130, 200, 100, 60, 12), False, "trop bas"), ((205, 111, 200, 100, 60, 12), True, "dans un coin")]:
    exige(bool(f(*args)) == but, f"dedans{args} devrait donner {but} : le point est {ou}.")`,
      indices: ['Il y a quatre choses à vérifier : gauche, droite, haut et bas.', 'Le bord droit est à <code>x + l</code>, le bord du bas à <code>y + h</code>.'],
      solution: 'def dedans(px, py, x, y, l, h):\n    return px > x and px < x + l and py > y and py < y + h\n\nprint(dedans(50, 50, 10, 10, 100, 100))' },
    { titre: 'Attrape la pièce', ecran: true,
      consigne: 'Pilote un cercle <code>"red"</code> qui part de (100, 150) et avance de 5 par image. Une pièce <code>"gold"</code> attend en (300, 150). Quand les centres sont à <b>moins de 30</b> en x et en y : <code>score</code> gagne 1, un <code>bip</code> sonne, et la pièce part au <b>hasard</b> avec <code>randint</code> (d’abord x, puis y).',
      depart: 'from pixel import *\nfrom random import randint\n\nx = 100\ny = 150\npx = 300\npy = 150\nscore = 0\n',
      controle: PILOTES + `
exige(compte("randint") >= 2, "La pièce doit changer de place au hasard : un randint pour x, un pour y.")
r = essai(images=20)
im = film(r, 20)
exige(rond(im[0], "red") and rond(im[0], "gold"), "Il faut un cercle « red » pour le joueur et un cercle « gold » pour la pièce.")
exige((rond(im[-1], "gold")["x"], rond(im[-1], "gold")["y"]) == (300, 150) and r.variables.get("score") == 0, "Tant que le joueur ne bouge pas, la pièce reste en (300, 150) et le score à 0.")
r = essai(images=60, appuis=[["droite"]] * 60, hasard=[60, 40])
im = r.images
exige(rond(im[-1], "red")["x"] > 250, "Le joueur doit avancer vers la droite avec la flèche.")
exige(r.variables.get("score") == 1, f"Le joueur a traversé la pièce : score devrait valoir 1, pas {r.variables.get('score')}.")
p = rond(im[-1], "gold")
exige(p and (p["x"], p["y"]) == (60, 40), "Une fois attrapée, la pièce doit partir à la place tirée au sort.")
exige(r.notes, "Joue un bip quand la pièce est attrapée.")
r = essai(images=40, appuis=[["haut"]] * 25)
exige(rond(r.images[-1], "red")["y"] < 100, "Le joueur doit aussi pouvoir monter et descendre.")
r = essai(images=80, appuis=[["haut"]] * 16 + [["droite"]] * 50, hasard=[60, 290])
exige(r.variables.get("score") == 0, "Le joueur est passé loin au-dessus de la pièce, mais elle a été attrapée. Vérifie aussi l'écart en y.")`,
      indices: ['Commence par reprendre ta soucoupe volante, puis dessine la pièce.', '<code>if abs(x - px) < 30 and abs(y - py) < 30:</code>', 'La nouvelle place : <code>px = randint(20, 380)</code> et <code>py = randint(20, 280)</code>'],
      solution: 'from pixel import *\nfrom random import randint\n\nx = 100\ny = 150\npx = 300\npy = 150\nscore = 0\nwhile True:\n    effacer()\n    cercle(px, py, 15, "gold")\n    cercle(x, y, 20, "red")\n    ecrire(score, 10, 10)\n    pause(0.03)\n    if appuyee("droite"):\n        x = x + 5\n    if appuyee("gauche"):\n        x = x - 5\n    if appuyee("haut"):\n        y = y - 5\n    if appuyee("bas"):\n        y = y + 5\n    if abs(x - px) < 30 and abs(y - py) < 30:\n        score = score + 1\n        bip("do2")\n        px = randint(20, 380)\n        py = randint(20, 280)' },
    { titre: 'Balle et raquette', ecran: true,
      consigne: 'Réunis ta <b>balle folle</b> et ta <b>raquette</b> ! La balle rebondit sur le haut, la gauche et la droite. En bas, elle rebondit seulement si la raquette est dessous. Si elle dépasse <code>y = 300</code>, affiche <samp>Perdu</samp> et arrête la boucle avec <code>break</code>.',
      depart: 'from pixel import *\n\nx = 200\ny = 50\nvx = 4\nvy = 5\nrx = 170\n',
      controle: PILOTES + `
r = essai(images=300)
im = film(r, 20)
exige(rond(im[0]) and raquette(im[0]), "Il faut une balle (cercle) et une raquette (rectangle à y = 270).")
exige(r.montre("perdu"), "Si la raquette ne bouge pas, la balle tombe à côté : il faut afficher Perdu.")
exige(len(r.images) < 299, "Après Perdu, la partie doit s'arrêter : utilise break.")
r = essai(images=700, appuis=suivre)
exige(not r.montre("perdu") and len(r.images) >= 699, "J'ai gardé la raquette sous la balle, mais j'ai perdu quand même. La balle doit rebondir sur la raquette.")
b = [rond(i) for i in r.images]
exige(max(c["x"] for c in b) <= 400 and min(c["x"] for c in b) >= 0, "La balle sort sur les côtés.")
exige(min(c["y"] for c in b) >= 0, "La balle sort par le haut.")
exige(sum(c["y"] > 230 for c in b) > 5 and min(c["y"] for c in b[100:]) < 100, "Après la raquette, la balle doit remonter jusqu'en haut.")`,
      indices: ['La balle touche la raquette si <code>y > 260</code> et si <code>x</code> est entre <code>rx</code> et <code>rx + 60</code>.', 'Pour éviter que la balle tremble dans la raquette, ne la fais rebondir que si elle descend : <code>vy > 0</code>.', '<code>if y > 300:</code>, affiche Perdu puis <code>break</code>.'],
      solution: 'from pixel import *\n\nx = 200\ny = 50\nvx = 4\nvy = 5\nrx = 170\nwhile True:\n    effacer()\n    cercle(x, y, 10, "red")\n    rectangle(rx, 270, 60, 12, "navy")\n    pause(0.03)\n    if appuyee("droite") and rx < 336:\n        rx = rx + 8\n    if appuyee("gauche") and rx > 8:\n        rx = rx - 8\n    x = x + vx\n    y = y + vy\n    if x > 390 or x < 10:\n        vx = -vx\n    if y < 10:\n        vy = -vy\n    if y > 260 and y < 285 and vy > 0 and x > rx and x < rx + 60:\n        vy = -vy\n        bip("mi")\n    if y > 300:\n        print("Perdu")\n        break' },
  ],
}
