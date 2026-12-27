import { PILOTES } from './_pilotes.js'
const nuit = ['r', 0, 0, 400, 300, '#14213d']
const pluie = (d) => [nuit, ['c', 60, 40 + d, 16, 'orange'], ['c', 200, 100 + d, 16, 'orange'], ['c', 330, 20 + d, 16, 'orange']]
export default {
  id: 'ennemis',
  titre: 'Les ennemis attaquent',
  resume: 'Plusieurs ennemis, des vies',
  code: `from pixel import *

ennemis = [[60, 40], [200, 100]]
while True:
    effacer()
    for e in ennemis:
        cercle(e[0], e[1], 16, "orange")
        e[1] = e[1] + 5
    pause(0.03)`,
  etapes: [
    { texte: 'Un ennemi, c’est facile : une variable x, une variable y. Mais pour dix ennemis ? Il faudrait vingt variables ! On va plutôt utiliser <b>une liste</b>.',
      scene: { t: { type: 'toile', x: 560, y: 220, formes: pluie(0) } } },
    { ligne: 3, texte: 'Chaque ennemi est une petite liste <code>[x, y]</code>. Et tous les ennemis sont rangés dans une grande liste. Une liste de listes !',
      scene: { a: { type: 'liste', x: 80, y: 130, valeurs: ['60', '40'] }, b: { type: 'liste', x: 80, y: 260, valeurs: ['200', '100'] } } },
    { ligne: 6, texte: 'La boucle visite les ennemis l’un après l’autre. <code>e</code> est l’ennemi du moment.',
      scene: { e: { type: 'jeton', x: 180, y: 60, texte: 'e', genre: 'signe' } } },
    { ligne: 7, texte: '<code>e[0]</code> est son x, et <code>e[1]</code> est son y.', scene: {} },
    { ligne: 8, texte: 'On ajoute 5 à son y : il descend. Souviens-toi de la leçon sur la mémoire : <code>e</code> montre le <b>vrai</b> ennemi, donc la grande liste change aussi.',
      scene: { a: { valeurs: ['60', '45'] } } },
    { ligne: 8, texte: 'Même chose pour le suivant.', scene: { e: { y: 340 }, b: { valeurs: ['200', '105'] } } },
    { ligne: 9, texte: 'Quand tous ont bougé, on fait la pause. Image après image, ça tombe de partout !',
      scene: { e: null, t: { formes: pluie(90) } } },
  ],
  missions: [
    { titre: 'Pluie de météorites', ecran: true,
      consigne: 'Dessine les 5 météorites (des <code>cercle</code>) et fais-les tomber de <b>5</b> par image. Quand une météorite dépasse le bas (<code>y</code> plus grand que 300), elle revient en haut, à <b>0</b>.',
      depart: 'from pixel import *\n\nmeteorites = [[50, 0], [130, -80], [210, -160], [290, -40], [370, -120]]\n',
      controle: PILOTES + `
im = film(essai(images=250), 250)
def ys(i):
    return {round(a["x"]): a["y"] for a in i if a["t"] == "cercle"}
exige(len(ys(im[0])) == 5, f"Je devrais voir 5 météorites, mais j'en vois {len(ys(im[0]))}.")
exige(all(set(ys(i)) == {50, 130, 210, 290, 370} for i in im), "Les météorites doivent tomber tout droit, sans changer de x.")
for x in (50, 130, 210, 290, 370):
    y = [ys(i)[x] for i in im]
    exige(y[6] - y[1] == 25, f"La météorite x = {x} doit descendre de 5 par image.")
    exige(max(y) <= 305, f"La météorite x = {x} est tombée trop bas sans revenir.")
    exige(any(b < a for a, b in zip(y, y[1:])), f"La météorite x = {x} ne revient jamais en haut.")
    exige(all(b == 0 or b == 5 for a, b in zip(y, y[1:]) if b < a), "Une météorite qui revient doit repartir de y = 0.")
exige(compte("For") >= 1 and compte("cercle") == 1, "Une boucle for et un seul cercle suffisent pour les 5 météorites.")`,
      indices: ['<code>for m in meteorites:</code> visite chaque météorite. Son x est <code>m[0]</code>, son y est <code>m[1]</code>.', 'Dans la boucle for : <code>if m[1] > 300:</code>, remets <code>m[1]</code> à 0.'],
      solution: 'from pixel import *\n\nmeteorites = [[50, 0], [130, -80], [210, -160], [290, -40], [370, -120]]\nwhile True:\n    effacer("navy")\n    for m in meteorites:\n        cercle(m[0], m[1], 12, "orange")\n        m[1] = m[1] + 5\n        if m[1] > 300:\n            m[1] = 0\n    pause(0.03)' },
    { titre: 'Trois vies', ecran: true,
      consigne: 'Ajoute un vaisseau : un cercle <code>"cyan"</code> qui part de (200, 270) et bouge à gauche et à droite de <b>8</b>. Si une météorite est à <b>moins de 25</b> de lui, en x et en y, il perd une <code>vie</code> et la météorite repart de 0. À 0 vie, affiche <samp>Perdu</samp> et arrête tout.',
      depart: 'from pixel import *\n\nmeteorites = [[50, 0], [130, -80], [210, -160], [290, -40], [370, -120]]\nx = 200\nvies = 3\n',
      controle: PILOTES + `
def fuir(image):
    c = rond(image, "cyan")
    return [] if not c or abs(c["x"] - 170) < 8 else ["gauche"] if c["x"] > 170 else ["droite"]
r = essai(images=10)
im = film(r, 10)
exige(rond(im[0], "cyan"), "Je ne vois pas le vaisseau. Dessine un cercle « cyan ».")
exige(len([a for a in im[0] if a["t"] == "cercle"]) == 6, "Je devrais voir 5 météorites et 1 vaisseau.")
r = essai(images=105)
exige(r.variables.get("vies") == 2, f"Après la première météorite, il doit rester 2 vies, pas {r.variables.get('vies')}. La météorite repart-elle bien de 0 ?")
r = essai(images=600)
exige(r.montre("perdu") and r.variables.get("vies") == 0, "Si le vaisseau ne bouge pas, il finit par perdre ses 3 vies : affiche Perdu.")
exige(len(r.images) < 599, "Après Perdu, la partie doit s'arrêter.")
r = essai(images=400, appuis=fuir)
exige(rond(r.images[-1], "cyan")["x"] != 200, "Le vaisseau ne bouge pas avec les flèches.")
exige(r.variables.get("vies") == 3, "J'ai évité toutes les météorites, mais j'ai perdu des vies. Vérifie l'écart en x et en y.")`,
      indices: ['Dans la boucle for, compare chaque météorite avec le vaisseau, comme pour la pièce.', '<code>if abs(m[0] - x) < 25 and abs(m[1] - 270) < 25:</code>', 'La boucle du jeu peut être <code>while vies > 0:</code>. Le <code>print("Perdu")</code> se met alors après.'],
      solution: 'from pixel import *\n\nmeteorites = [[50, 0], [130, -80], [210, -160], [290, -40], [370, -120]]\nx = 200\nvies = 3\nwhile vies > 0:\n    effacer("navy")\n    for m in meteorites:\n        cercle(m[0], m[1], 12, "orange")\n        m[1] = m[1] + 5\n        if m[1] > 300:\n            m[1] = 0\n        if abs(m[0] - x) < 25 and abs(m[1] - 270) < 25:\n            vies = vies - 1\n            m[1] = 0\n            bip("do")\n    cercle(x, 270, 12, "cyan")\n    ecrire(vies, 10, 10, "white")\n    pause(0.03)\n    if appuyee("droite") and x < 380:\n        x = x + 8\n    if appuyee("gauche") and x > 20:\n        x = x - 8\nprint("Perdu")' },
    { titre: 'Feu !', ecran: true,
      consigne: 'Un ennemi <code>"orange"</code> attend en (300, 50). Ton vaisseau <code>"cyan"</code> part de (200, 270) et bouge de 8. Avec <b>espace</b>, il tire un missile <code>"red"</code> qui monte de <b>10</b> par image. Touché (à moins de 20 en x et en y) ? <code>score</code> gagne 1, le missile disparaît, et l’ennemi change de x au hasard. Un seul missile à la fois.',
      depart: 'from pixel import *\nfrom random import randint\n\nx = 200\nex = 300\nscore = 0\nmissile = None\n',
      controle: PILOTES + `
def viser(image):
    v, e = rond(image, "cyan"), rond(image, "orange")
    if not v or not e:
        return []
    d = e["x"] - v["x"]
    return ["droite"] if d > 7 else ["gauche"] if d < -7 else ["espace"]
r = essai(images=40)
im = film(r, 40)
exige(rond(im[0], "cyan") and rond(im[0], "orange"), "Il faut un vaisseau « cyan » et un ennemi « orange ».")
exige(not any(rond(i, "red") for i in im) and r.variables.get("score") == 0, "Sans appuyer sur espace, il ne doit pas y avoir de missile.")
r = essai(images=60, appuis=[[], [], ["espace"]])
m = [rond(i, "red")["y"] for i in r.images if rond(i, "red")]
exige(m, "Avec espace, je devrais voir un missile « red ».")
exige(all(a - b == 10 for a, b in zip(m, m[1:])), "Le missile doit monter de 10 par image.")
exige(m[0] > 200, "Le missile doit partir du vaisseau.")
exige(r.variables.get("score") == 0, "Ce missile est passé loin de l'ennemi : le score ne doit pas changer.")
exige(not rond(r.images[-1], "red"), "Un missile qui sort par le haut doit disparaître.")
r = essai(images=60, appuis=[["espace"]] * 60)
exige(all(len([a for a in i if a["t"] == "cercle" and a["couleur"] == "red"]) <= 1 for i in r.images), "Il ne faut qu'un seul missile à la fois.")
r = essai(images=400, appuis=viser, hasard=[80, 340, 150, 260])
exige(r.variables.get("score", 0) >= 2, f"J'ai visé l'ennemi plusieurs fois, mais le score vaut {r.variables.get('score')}.")
exige(any(rond(i, "orange")["x"] == 80 for i in r.images if rond(i, "orange")), "Une fois touché, l'ennemi doit partir au x tiré au sort.")`,
      indices: ['<code>None</code> veut dire « rien » : pas de missile. Pour tirer : <code>missile = [x, 260]</code>', 'On tire seulement si <code>appuyee("espace") and missile == None</code>.', 'Fais avancer et dessine le missile seulement sous <code>if missile != None:</code>. S’il sort ou s’il touche, remets-le à <code>None</code>.'],
      solution: 'from pixel import *\nfrom random import randint\n\nx = 200\nex = 300\nscore = 0\nmissile = None\nwhile True:\n    effacer("navy")\n    cercle(ex, 50, 15, "orange")\n    cercle(x, 270, 15, "cyan")\n    ecrire(score, 10, 10, "white")\n    if missile != None:\n        cercle(missile[0], missile[1], 5, "red")\n    pause(0.03)\n    if appuyee("droite") and x < 380:\n        x = x + 8\n    if appuyee("gauche") and x > 20:\n        x = x - 8\n    if missile != None:\n        missile[1] = missile[1] - 10\n        if abs(missile[0] - ex) < 20 and abs(missile[1] - 50) < 20:\n            score = score + 1\n            bip("sol")\n            ex = randint(20, 380)\n            missile = None\n        elif missile[1] < 0:\n            missile = None\n    if appuyee("espace") and missile == None:\n        missile = [x, 260]' },
  ],
}
