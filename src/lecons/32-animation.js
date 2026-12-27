import { PILOTES } from './_pilotes.js'
const b = (x, y = 150) => ['c', x, y, 20, 'red']
export default {
  id: 'animation',
  titre: 'Ça bouge tout seul !',
  resume: 'Animer image par image',
  code: `from pixel import *

x = 20
vx = 5
while True:
    effacer()
    cercle(x, 150, 20, "red")
    pause(0.03)
    x = x + vx
    if x > 380 or x < 20:
        vx = -vx`,
  etapes: [
    { texte: 'Un dessin animé, c’est plein d’<b>images</b> montrées très vite, chacune un tout petit peu différente. Un jeu vidéo fait pareil.',
      scene: { t: { type: 'toile', x: 260, y: 220, formes: [b(100)] }, f: { type: 'jeton', x: 620, y: 90, texte: 'image 1', genre: 'signe' } } },
    { ligne: 4, texte: '<code>vx</code> est la <b>vitesse</b> : de combien la balle avance à chaque image.',
      scene: { v: { type: 'boite', x: 620, y: 300, nom: 'vx', valeur: '5' } } },
    { ligne: 7, texte: 'À chaque tour de boucle : on efface, on dessine…', scene: {} },
    { ligne: 8, texte: '… on attend un tout petit instant avec <code>pause(0.03)</code>. Ça fait environ 30 images par seconde.', scene: {} },
    { ligne: 9, texte: 'Puis on avance la balle, et on recommence. On n’attend aucune touche : ça bouge tout seul !',
      scene: { t: { formes: [b(200)] }, f: { texte: 'image 21' } } },
    { ligne: 10, texte: 'La balle arrive au bord droit…', scene: { t: { formes: [b(380)] }, f: { texte: 'image 73' } } },
    { ligne: 11, texte: '… alors on <b>inverse la vitesse</b>. <code>-vx</code> change 5 en -5 : la balle repart vers la gauche.',
      scene: { v: { valeur: '-5' } } },
    { ligne: 9, texte: 'Ajouter -5, c’est enlever 5. Et si elle touche le bord gauche, -5 redevient 5. C’est un rebond !',
      scene: { t: { formes: [b(280)] }, f: { texte: 'image 93' } } },
  ],
  missions: [
    { titre: 'La bulle qui monte', ecran: true,
      consigne: 'Une bulle (un <code>cercle</code>) part de (200, 280) et <b>monte de 4</b> à chaque image. Quand elle dépasse le haut (<code>y</code> plus petit que 0), elle repart de 280.',
      depart: 'from pixel import *\n\ny = 280\n',
      controle: PILOTES + `
im = film(essai(images=200), 100)
exige(all(rond(i) for i in im), "Je ne vois pas de cercle à chaque image.")
y = [rond(i)["y"] for i in im]
exige(all(len([a for a in i if a["t"] == "cercle"]) == 1 for i in im), "Je vois plusieurs bulles : efface l'écran à chaque tour.")
exige(y[0] in (280, 276), f"La bulle doit partir de y = 280, pas de {y[0]}.")
exige(y[1] < y[0], "La bulle doit monter. Rappel : y diminue quand on monte.")
exige(y[0] - y[10] == 40, f"En 10 images, la bulle doit monter de 40. Elle a bougé de {y[0] - y[10]}.")
exige(min(y) >= -4, "La bulle est partie trop haut sans revenir en bas.")
exige(min(y) <= 10, "La bulle doit monter jusqu'en haut avant de repartir.")
exige(y.count(280) + y.count(276) >= 2, "Quand la bulle dépasse le haut, elle doit repartir de 280.")`,
      indices: ['La boucle : effacer, dessiner, pause, changer <code>y</code>.', 'Après avoir changé <code>y</code> : <code>if y < 0:</code>, remets-le à 280.'],
      solution: 'from pixel import *\n\ny = 280\nwhile True:\n    effacer()\n    cercle(200, y, 15, "skyblue")\n    pause(0.03)\n    y = y - 4\n    if y < 0:\n        y = 280' },
    { titre: 'La balle folle', ecran: true,
      consigne: 'La balle part de (100, 100). Elle avance de 6 en x <b>et</b> de 4 en y à chaque image, et rebondit sur les <b>quatre bords</b>. Son centre ne sort jamais de l’écran.',
      depart: 'from pixel import *\n\nx = 100\ny = 100\nvx = 6\nvy = 4\n',
      controle: PILOTES + `
im = film(essai(images=500), 100)
exige(all(rond(i) for i in im), "Je ne vois pas de cercle à chaque image.")
p = [(rond(i)["x"], rond(i)["y"]) for i in im]
exige(p[0] in ((100, 100), (106, 104)), "La balle doit partir de (100, 100).")
exige(p[5][0] - p[0][0] == 30 and p[5][1] - p[0][1] == 20, "La balle doit avancer de 6 en x et de 4 en y à chaque image.")
for x, y in p:
    exige(0 <= x <= 400, f"La balle est sortie sur le côté : x vaut {x}.")
    exige(0 <= y <= 300, f"La balle est sortie en haut ou en bas : y vaut {y}.")
exige(max(x for x, _ in p) >= 350 and min(x for x, _ in p) <= 50, "La balle doit aller jusqu'aux bords gauche et droit avant de rebondir.")
exige(max(y for _, y in p) >= 250 and min(y for _, y in p) <= 50, "La balle doit aller jusqu'aux bords haut et bas avant de rebondir.")`,
      indices: ['Il y a deux vitesses, donc deux rebonds : un pour <code>vx</code>, un pour <code>vy</code>.', 'Pour y, les limites sont par exemple 20 et 280.'],
      solution: 'from pixel import *\n\nx = 100\ny = 100\nvx = 6\nvy = 4\nwhile True:\n    effacer()\n    cercle(x, y, 20, "red")\n    pause(0.03)\n    x = x + vx\n    y = y + vy\n    if x > 380 or x < 20:\n        vx = -vx\n    if y > 280 or y < 20:\n        vy = -vy' },
    { titre: 'Énigme : le cœur qui bat', ecran: true,
      consigne: 'Dessine un cercle au milieu de l’écran qui <b>respire</b> : son rayon grandit petit à petit de 20 à 60, puis rétrécit de 60 à 20, et recommence sans fin. La balle rebondissait entre deux bords… et si le rayon faisait pareil ?',
      depart: 'from pixel import *\n\n',
      controle: PILOTES + `
im = film(essai(images=400), 50)
exige(all(rond(i) for i in im), "Je ne vois pas de cercle à chaque image.")
exige(all(len([a for a in i if a["t"] == "cercle"]) == 1 for i in im), "Je vois plusieurs cercles : efface l'écran à chaque tour.")
exige((rond(im[0])["x"], rond(im[0])["y"]) == (200, 150), "Le cercle doit être au milieu, au point (200, 150).")
r = [rond(i)["r"] for i in im]
exige(max(r) > min(r), "Le rayon ne change pas.")
exige(min(r) >= 14 and max(r) <= 66, f"Le rayon doit rester entre 20 et 60. Il va de {min(r)} à {max(r)}.")
exige(min(r) <= 26 and max(r) >= 54, f"Le rayon doit aller de 20 jusqu'à 60. Il va de {min(r)} à {max(r)}.")
exige(all(abs(a - c) <= 10 for a, c in zip(r, r[1:])), "Le rayon saute d'un coup. Il doit changer petit à petit, dans les deux sens.")
sens = [c > a for a, c in zip(r, r[1:]) if a != c]
exige(sum(a != c for a, c in zip(sens, sens[1:])) >= 2, "Le cœur ne bat qu'une fois. Il doit grandir et rétrécir sans fin.")`,
      indices: ['Crée une variable pour le rayon, et une autre pour sa vitesse.', 'Quand le rayon dépasse 60 ou passe sous 20, inverse la vitesse.'],
      solution: 'from pixel import *\n\nrayon = 20\nv = 2\nwhile True:\n    effacer()\n    cercle(200, 150, rayon, "crimson")\n    pause(0.03)\n    rayon = rayon + v\n    if rayon >= 60 or rayon <= 20:\n        v = -v' },
  ],
}
