import { PILOTES } from './_pilotes.js'
const vue = (xs) => [['r', 0, 0, 400, 300, '#87ceeb'], ['r', 0, 250, 400, 50, 'green'], ...xs.map((x) => ['r', Math.max(x, 0), 190, Math.min(20, x + 20, 400 - x), 60, 'brown']), ['c', 100, 230, 20, 'red']]
export default {
  id: 'defilement',
  titre: 'Le décor défile',
  resume: 'L’illusion du mouvement',
  code: `from pixel import *

arbres = [50, 200, 350]
while True:
    effacer("skyblue")
    rectangle(0, 250, 400, 50, "green")
    for i in range(3):
        rectangle(arbres[i], 190,
                  20, 60, "brown")
        arbres[i] = arbres[i] - 4
        if arbres[i] < -20:
            arbres[i] = arbres[i] + 450
    cercle(100, 230, 20, "red")
    pause(0.03)`,
  etapes: [
    { texte: 'Dans un train, on a l’impression que les arbres <b>reculent</b>. Les jeux utilisent cette illusion : le héros ne bouge pas, c’est le <b>décor</b> qui défile !',
      scene: { t: { type: 'toile', x: 270, y: 220, formes: vue([50, 200, 350]) } } },
    { ligne: 3, texte: 'La liste garde le <code>x</code> de chaque arbre.',
      scene: { l: { type: 'liste', x: 495, y: 130, valeurs: ['50', '200', '350'] } } },
    { ligne: 10, texte: 'À chaque image, chaque arbre recule de 4. On écrit <code>arbres[i]</code> pour changer la case de la liste.',
      scene: { l: { valeurs: ['46', '196', '346'] }, t: { formes: vue([46, 196, 346]) } } },
    { ligne: 13, texte: 'Le héros est toujours dessiné au même endroit. Et pourtant, on dirait qu’il court !',
      scene: { l: { valeurs: ['-10', '140', '290'] }, t: { formes: vue([-10, 140, 290]) } } },
    { ligne: 11, texte: 'Quand un arbre est complètement sorti à gauche…', scene: { l: { valeurs: ['-22', '128', '278'] }, t: { formes: vue([-22, 128, 278]) } } },
    { ligne: 12, texte: '… on le remet loin à droite. Trois arbres espacés de 150, ça fait 450 : en ajoutant 450, l’espace reste <b>toujours le même</b>.',
      scene: { l: { valeurs: ['428', '128', '278'] } } },
    { ligne: 8, texte: 'Avec trois arbres seulement, la forêt paraît sans fin.', scene: { l: { valeurs: ['368', '68', '218'] }, t: { formes: vue([368, 68, 218]) } } },
  ],
  missions: [
    { titre: 'Sur la route', ecran: true,
      consigne: 'La route est <code>"gray"</code>. Dessine les 5 traits <code>"white"</code> de la liste, de <b>40 sur 8</b>, à <code>y = 150</code>, et fais-les reculer de <b>5</b> par image. Un trait complètement sorti (<code>x</code> plus petit que -40) avance de <b>450</b>. Pose une voiture <code>"red"</code> qui ne bouge pas.',
      depart: 'from pixel import *\n\ntraits = [0, 90, 180, 270, 360]\n',
      controle: PILOTES + `
im = film(essai(images=250), 250)
def xs(i):
    return sorted(a["x"] for a in i if a["t"] == "rect" and a["couleur"] == "white" and (a["l"], a["h"]) == (40, 8))
exige(len(xs(im[0])) == 5, f"Je devrais voir 5 traits « white » de 40 sur 8, mais j'en vois {len(xs(im[0]))}.")
exige(all(i[0]["t"] == "fond" and i[0]["couleur"].lower() in ("gray", "grey") for i in im), "Commence chaque image avec effacer(\\"gray\\").")
exige(xs(im[0])[1] - xs(im[1])[1] == 5, "Les traits doivent reculer de 5 par image.")
for n, i in enumerate(im):
    x = xs(i)
    exige(len(x) == 5, "Il doit toujours y avoir 5 traits.")
    exige(x[0] >= -46, "Un trait est sorti à gauche sans jamais revenir.")
    exige(all(b - a == 90 for a, b in zip(x, x[1:])), "L'espace entre les traits a changé. Ajoute 450 au trait qui est sorti, au lieu de le remettre à une place fixe.")
v = [[(a["t"], a["x"], a["y"]) for a in i if a["t"] in ("rect", "cercle") and a["couleur"] == "red"] for i in im]
exige(v[0], "Il manque la voiture « red ».")
exige(all(x == v[0] for x in v), "La voiture ne doit pas bouger : c'est la route qui défile.")`,
      indices: ['<code>for i in range(5):</code> visite les traits. Le trait numéro <code>i</code> est <code>traits[i]</code>.', 'Dessine-le, puis <code>traits[i] = traits[i] - 5</code>.', 'S’il est sorti : <code>traits[i] = traits[i] + 450</code>. Dessine la voiture après la boucle for.'],
      solution: 'from pixel import *\n\ntraits = [0, 90, 180, 270, 360]\nwhile True:\n    effacer("gray")\n    for i in range(5):\n        rectangle(traits[i], 150, 40, 8, "white")\n        traits[i] = traits[i] - 5\n        if traits[i] < -40:\n            traits[i] = traits[i] + 450\n    rectangle(80, 170, 60, 30, "red")\n    pause(0.03)' },
    { titre: 'Voyage dans les étoiles', ecran: true,
      consigne: 'Par la fenêtre, ce qui est <b>loin</b> semble aller moins vite. Chaque étoile est <code>[x, y, vitesse]</code>. Sur un fond <code>"black"</code>, dessine-la avec un cercle <code>"white"</code> dont le <b>rayon est sa vitesse</b>, et fais-la reculer de sa vitesse. Quand <code>x</code> passe sous 0, elle repart de <b>400</b>, avec un <code>y</code> au hasard.',
      depart: 'from pixel import *\nfrom random import randint\n\netoiles = [[50, 40, 1], [150, 120, 1], [250, 220, 2], [350, 80, 2], [100, 180, 4], [300, 260, 4]]\n',
      controle: PILOTES + `
exige(compte("randint") >= 1, "Le nouveau y doit être tiré au hasard avec randint.")
im = film(essai(images=150, hasard=[77]), 150)
def e(i):
    return [(a["x"], a["y"], a["r"]) for a in i if a["t"] == "cercle" and a["couleur"] == "white"]
exige(all(len(e(i)) == 6 for i in im), f"Je devrais voir 6 étoiles « white » à chaque image, mais j'en vois {len(e(im[0]))}.")
exige(im[0][0]["t"] == "fond" and im[0][0]["couleur"].lower() == "black", "Le fond doit être « black ».")
exige(sorted(a[2] for a in e(im[0])) == [1, 1, 2, 2, 4, 4], "Le rayon d'une étoile est sa vitesse : etoile[2].")
retours = 0
for a, b in zip(im, im[1:]):
    for (x1, y1, r), (x2, y2, _) in zip(e(a), e(b)):
        if x2 > x1:
            retours += 1
            exige(x2 >= 396, f"Une étoile sortie doit repartir de x = 400, pas de {x2}.")
            exige(y2 == 77, "Une étoile qui repart doit avoir un nouveau y, tiré au hasard.")
        else:
            exige(x1 - x2 == r, f"Une étoile de vitesse {r} doit reculer de {r} par image. Elle a reculé de {x1 - x2}.")
            exige(x2 >= -5, "Une étoile est sortie à gauche sans revenir.")
exige(retours, "Les étoiles sorties ne reviennent jamais.")`,
      indices: ['<code>for e in etoiles:</code> visite les étoiles, comme pour les météorites. <code>e[0]</code> est x, <code>e[1]</code> est y et <code>e[2]</code> la vitesse.', '<code>e[0] = e[0] - e[2]</code>', 'Si <code>e[0] < 0</code> : remets <code>e[0]</code> à 400 et tire un nouveau <code>e[1]</code>.'],
      solution: 'from pixel import *\nfrom random import randint\n\netoiles = [[50, 40, 1], [150, 120, 1], [250, 220, 2], [350, 80, 2], [100, 180, 4], [300, 260, 4]]\nwhile True:\n    effacer("black")\n    for e in etoiles:\n        cercle(e[0], e[1], e[2], "white")\n        e[0] = e[0] - e[2]\n        if e[0] < 0:\n            e[0] = 400\n            e[1] = randint(0, 300)\n    pause(0.03)' },
    { titre: 'Le coureur du désert', ecran: true,
      consigne: 'Un vrai jeu ! Le héros est un cercle <code>"red"</code> en <code>x = 80</code>, au sol à <code>y = 250</code>. Il saute avec <b>espace</b>, comme dans « Le saut ». Un cactus <code>"green"</code> de <b>20 sur 40</b> part de (400, 230) et recule de <b>6</b> par image.<ul><li>sorti à gauche (plus petit que -20) : il repart de 400 et <code>score</code> gagne 1</li><li>touché (écart en x <b>plus petit que 25</b>, et héros <b>plus bas que 210</b>) : <samp>Perdu</samp>, et le jeu s’arrête</li></ul>',
      depart: 'from pixel import *\n\ny = 250\nvy = 0\ncactus = 400\nscore = 0\n',
      controle: PILOTES + `
def cact(i):
    c = [a for a in i if a["t"] == "rect" and a["couleur"] == "green" and (a["l"], a["h"]) == (20, 40)]
    return c[-1] if c else None
def sauter(i):
    c = cact(i)
    return ["espace"] if c and 80 < c["x"] < 145 else []
r = essai(images=200)
im = film(r, 20)
exige(rond(im[0], "red") and cact(im[0]), "Il faut un héros (cercle « red ») et un cactus (rectangle « green » de 20 sur 40).")
exige(rond(im[0], "red")["x"] == 80 and rond(im[0], "red")["y"] == 250, "Le héros doit être en (80, 250).")
exige(cact(im[0])["x"] - cact(im[1])["x"] == 6, "Le cactus doit reculer de 6 par image.")
exige(r.montre("perdu"), "Le héros n'a pas sauté : le cactus le touche, il faut afficher Perdu.")
exige(len(r.images) < 199, "Après Perdu, la partie doit s'arrêter.")
exige(cact(r.images[-1])["x"] <= 125, "Le héros a perdu alors que le cactus était encore loin.")
r = essai(images=45, appuis=[[], ["espace"]])
ys = [rond(i, "red")["y"] for i in r.images]
exige(min(ys) < 200, "Avec espace, le héros doit sauter : vy = -12, puis la gravité ajoute 1 à chaque image.")
exige(max(ys) <= 250 and ys[-1] == 250, "Après son saut, le héros doit retomber au sol, à y = 250.")
r = essai(images=500, appuis=sauter)
exige(not r.montre("perdu"), "J'ai sauté au bon moment, mais j'ai perdu quand même. On touche le cactus seulement si le héros est plus bas que 210.")
exige(r.variables.get("score", 0) >= 5, f"J'ai évité au moins 5 cactus, mais le score vaut {r.variables.get('score')}.")
r = essai(images=90, appuis=[["espace"]] + [[]] * 100)
exige(r.montre("perdu"), "Le héros a sauté trop tôt et le cactus l'a touché : il faut afficher Perdu.")`,
      indices: ['Reprends ton programme du saut, et place le héros en <code>x = 80</code>.', 'Le cactus est comme un arbre du décor : il recule, puis revient à 400.', 'La collision : <code>if abs(cactus - 80) < 25 and y > 210:</code>, puis <code>print</code> et <code>break</code>.'],
      solution: 'from pixel import *\n\ny = 250\nvy = 0\ncactus = 400\nscore = 0\nwhile True:\n    effacer("moccasin")\n    rectangle(0, 270, 400, 30, "peru")\n    rectangle(cactus, 230, 20, 40, "green")\n    cercle(80, y, 20, "red")\n    ecrire(score, 10, 10)\n    pause(0.03)\n    if appuyee("espace") and y == 250:\n        vy = -12\n    y = y + vy\n    vy = vy + 1\n    if y >= 250:\n        y = 250\n        vy = 0\n    cactus = cactus - 6\n    if cactus < -20:\n        cactus = 400\n        score = score + 1\n        bip("mi")\n    if abs(cactus - 80) < 25 and y > 210:\n        print("Perdu ! Score :", score)\n        break' },
  ],
}
