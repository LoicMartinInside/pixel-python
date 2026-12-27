import { PILOTES } from './_pilotes.js'
const table = (ya, yb, x, y) => [['r', 10, ya, 10, 60, 'navy'], ['r', 380, yb, 10, 60, 'crimson'], ['c', x, y, 10, 'orange']]
const OUTILS = PILOTES + `
def palette(image, x):
    c = [a for a in image if a["t"] == "rect" and a["x"] == x and a["h"] == 60]
    return c[-1] if c else None
def vers(image, x, haut, bas):
    "Garde une raquette en face de la balle."
    b, p = rond(image), palette(image, x)
    if not b or not p:
        return []
    ecart = b["y"] - (p["y"] + 30)
    return [bas] if ecart > 6 else [haut] if ecart < -6 else []
def gauche(image):
    return vers(image, 10, "z", "s")
def droite(image):
    return vers(image, 380, "haut", "bas")
`
const raquettes = `    if appuyee("z") and ya > 0:
        ya = ya - 6
    if appuyee("s") and ya < 240:
        ya = ya + 6
`
const joueur2 = `    if appuyee("haut") and yb > 0:
        yb = yb - 6
    if appuyee("bas") and yb < 240:
        yb = yb + 6
`
const robot = `    if y < yb + 30 and yb > 0:
        yb = yb - 2
    if y > yb + 30 and yb < 240:
        yb = yb + 2
`
const dessin = `    effacer()
    rectangle(10, ya, 10, 60, "navy")
    rectangle(380, yb, 10, 60, "crimson")
`
const match = (tete, droite) => `${tete}
${dessin}    cercle(x, y, 10, "orange")
    ecrire(points_a, 150, 10)
    ecrire(points_b, 240, 10)
    pause(0.03)
${raquettes}${droite}    x = x + vx
    y = y + vy
    if y < 10 or y > 290:
        vy = -vy
    if vx < 0 and x > 10 and x < 30 and y > ya and y < ya + 60:
        vx = -vx
        bip("mi")
    if vx > 0 and x > 370 and x < 390 and y > yb and y < yb + 60:
        vx = -vx
        bip("sol")
    if x < 0:
        points_b = points_b + 1
        x = 200
        y = 150
    if x > 400:
        points_a = points_a + 1
        x = 200
        y = 150
`
const debut = 'from pixel import *\n\nya = 120\nyb = 120\nx = 200\ny = 150\nvx = 5\nvy = 3\npoints_a = 0\npoints_b = 0\n'
export default {
  id: 'duel',
  titre: 'Le duel',
  resume: 'Deux joueurs, puis un robot',
  code: `from pixel import *

y = 200
yb = 120
while True:
    effacer()
    cercle(300, y, 10, "orange")
    rectangle(380, yb, 10, 60, "crimson")
    pause(0.03)
    if y > yb + 30:
        yb = yb + 2
    if y < yb + 30:
        yb = yb - 2`,
  etapes: [
    { texte: 'Voici l’ancêtre des jeux vidéo : deux raquettes et une balle. À deux, chacun a ses touches : <b>z</b> et <b>s</b> à gauche, <b>haut</b> et <b>bas</b> à droite.',
      scene: { t: { type: 'toile', x: 300, y: 220, formes: table(120, 120, 200, 150) } } },
    { texte: '<code>appuyee</code> regarde chaque touche séparément. Les deux joueurs peuvent donc appuyer <b>en même temps</b> !',
      scene: { t: { formes: table(80, 170, 240, 170) } } },
    { texte: 'Et si tu es tout seul ? On peut programmer un <b>robot</b> pour tenir la raquette de droite.',
      scene: { t: { formes: table(80, 120, 300, 200) }, pixel: { type: 'robot', x: 650, y: 280, mini: true } } },
    { ligne: 10, texte: 'Le robot compare la balle avec le <b>milieu</b> de sa raquette. Elle mesure 60, donc son milieu est à <code>yb + 30</code>.',
      scene: { q: { type: 'question', x: 650, y: 110, texte: '200 > 150 ?', reponse: 'oui' } } },
    { ligne: 11, texte: 'La balle est plus bas : la raquette descend un peu.', scene: { t: { formes: table(80, 122, 300, 200) } } },
    { ligne: 11, texte: 'Image après image, elle rejoint la balle.', scene: { t: { formes: table(80, 168, 300, 200) }, q: { texte: '200 > 198 ?' } } },
    { ligne: 13, texte: 'Si le robot allait aussi vite que la balle, il ne raterait jamais. Il est donc plus <b>lent</b>, pour qu’on puisse gagner. C’est comme ça qu’on règle la difficulté d’un jeu !',
      scene: { q: null, pixel: { joie: true } } },
  ],
  missions: [
    { titre: 'Deux raquettes', ecran: true,
      consigne: 'Dessine deux raquettes de <b>10 sur 60</b> : une à <code>x = 10</code>, l’autre à <code>x = 380</code>. Elles partent de <code>y = 120</code> et bougent de <b>6</b> par image :<ul><li>à gauche : <code>"z"</code> monte, <code>"s"</code> descend</li><li>à droite : <code>"haut"</code> et <code>"bas"</code></li></ul>Aucune ne sort de l’écran.',
      depart: 'from pixel import *\n\nya = 120\nyb = 120\n',
      controle: OUTILS + `
def ys(*touches, n=60):
    im = film(essai(images=n, appuis=[touches] * n), n)
    exige(all(palette(i, 10) and palette(i, 380) for i in im), "Il faut deux raquettes de 10 sur 60 à chaque image : une à x = 10, l'autre à x = 380.")
    return [palette(i, 10)["y"] for i in im], [palette(i, 380)["y"] for i in im]
a, b = ys()
exige(set(a) == {120} and set(b) == {120}, "Sans toucher au clavier, les deux raquettes doivent rester à y = 120.")
for t, i, signe in [("z", 0, -1), ("s", 0, 1), ("haut", 1, -1), ("bas", 1, 1)]:
    p = ys(t)
    cote = ["gauche", "droite"][i]
    exige(p[i][5] - p[i][4] == 6 * signe, f"Avec la touche « {t} », la raquette de {cote} doit {'descendre' if signe > 0 else 'monter'} de 6 par image.")
    exige(set(p[1 - i]) == {120}, f"La touche « {t} » ne doit bouger que la raquette de {cote}.")
    exige(min(p[i]) >= -5 and max(p[i]) <= 245, f"Avec « {t} », la raquette de {cote} sort de l'écran. Elle mesure 60 et l'écran 300.")
    exige(min(p[i]) <= 10 or max(p[i]) >= 230, f"Avec « {t} », la raquette de {cote} s'arrête trop loin du bord.")
a, b = ys("s", "haut")
exige(a[5] > 120 and b[5] < 120, "Les deux joueurs doivent pouvoir jouer en même temps. As-tu utilisé elif ? Il ne regarde qu'une seule touche.")`,
      indices: ['C’est comme ta première raquette, mais c’est <code>y</code> qui change.', 'Il faut quatre <code>if</code>, un par touche.', 'Une raquette peut descendre tant que <code>ya < 240</code>, et monter tant que <code>ya > 0</code>.'],
      solution: 'from pixel import *\n\nya = 120\nyb = 120\nwhile True:\n' + dessin + '    pause(0.03)\n' + raquettes + joueur2 },
    { titre: 'Le match', ecran: true,
      consigne: 'Ajoute la balle : elle part de (200, 150), rebondit en haut, en bas, et sur les deux raquettes. Si elle sort à <b>droite</b>, <code>points_a</code> gagne 1. Si elle sort à <b>gauche</b>, <code>points_b</code> gagne 1. Ensuite, elle repart de (200, 150). Affiche les deux scores.',
      depart: debut,
      controle: OUTILS + `
r = essai(images=400)
im = film(r, 400)
exige(rond(im[0]) and palette(im[0], 10) and palette(im[0], 380), "Il faut une balle et deux raquettes à chaque image.")
def points(r):
    return r.variables.get("points_a"), r.variables.get("points_b")
exige(sum(points(r)) >= 2, "Personne ne bouge, et pourtant personne ne marque. Compte un point quand x passe sous 0 ou dépasse 400.")
y = [rond(i)["y"] for i in im]
exige(min(y) >= 0 and max(y) <= 300, "La balle sort par le haut ou par le bas.")
exige(any(a["t"] == "texte" for a in im[0]), "Affiche les deux scores avec ecrire.")
r = essai(images=700, appuis=lambda i: gauche(i) + droite(i))
exige(points(r) == (0, 0), f"Les deux raquettes suivaient bien la balle, mais des points ont été marqués : {points(r)}. La balle doit rebondir sur les deux raquettes.")
exige(all(0 <= rond(i)["x"] <= 400 for i in r.images), "La balle passe derrière une raquette.")
r = essai(images=700, appuis=gauche)
exige(points(r)[0] >= 1 and points(r)[1] == 0, f"Seule la raquette de gauche jouait : c'est points_a qui doit augmenter. J'ai points_a = {points(r)[0]} et points_b = {points(r)[1]}.")
r = essai(images=700, appuis=droite)
exige(points(r)[1] >= 1 and points(r)[0] == 0, f"Seule la raquette de droite jouait : c'est points_b qui doit augmenter. J'ai points_a = {points(r)[0]} et points_b = {points(r)[1]}.")`,
      indices: ['Reprends tes deux raquettes, puis ajoute la balle et ses rebonds en haut et en bas.', 'À gauche, la balle rebondit si elle va vers la gauche, <code>vx < 0</code>, si <code>x</code> est entre 10 et 30, et si <code>y</code> est entre <code>ya</code> et <code>ya + 60</code>.', 'Pour un point : ajoute 1, puis remets <code>x</code> à 200 et <code>y</code> à 150.'],
      solution: debut + match('while True:', joueur2) },
    { titre: 'Énigme : le robot', ecran: true,
      consigne: 'Un <b>robot</b> joue maintenant à droite : il suit la balle, mais de <b>2</b> par image seulement. Tu gardes <code>"z"</code> et <code>"s"</code>. Le premier à <b>3 points</b> gagne : affiche <samp>Gagné</samp> si c’est toi, <samp>Perdu</samp> si c’est le robot, et arrête la partie.',
      depart: debut,
      controle: OUTILS + `
r = essai(images=3000)
im = film(r, 50)
exige(rond(im[0]) and palette(im[0], 10) and palette(im[0], 380), "Il faut une balle et deux raquettes à chaque image.")
p = [palette(i, 380)["y"] for i in im]
exige(len(set(p)) > 3, "La raquette de droite ne bouge pas toute seule.")
exige(max(abs(a - b) for a, b in zip(p, p[1:])) <= 2, "Le robot va trop vite : 2 par image, pas plus.")
bons = sum((b - a) * (rond(i)["y"] - a - 30) >= 0 for i, a, b in zip(im, p, p[1:]))
exige(bons > 0.9 * len(p), "Le robot ne va pas vers la balle. Compare y avec le milieu de sa raquette, yb + 30.")
exige(min(p) >= -2 and max(p) <= 242, "La raquette du robot sort de l'écran.")
exige(r.montre("perdu") and not r.montre("gagné"), "Je n'ai pas bougé : le robot doit arriver à 3 points, et il faut afficher Perdu.")
exige(r.variables.get("points_b") == 3 and len(r.images) < 2999, "La partie doit s'arrêter dès que le robot a 3 points.")
r = essai(images=6000, appuis=gauche)
exige(r.montre("gagné") and not r.montre("perdu"), "J'ai renvoyé toutes les balles : il faut afficher Gagné à 3 points.")
exige(r.variables.get("points_a") == 3 and len(r.images) < 5999, "La partie doit s'arrêter dès que le joueur a 3 points.")
r = essai(images=60, appuis=[["haut"]] * 60)
exige([palette(i, 380)["y"] for i in r.images] == p[:60], "La flèche haut fait encore bouger la raquette de droite : c'est le robot qui la commande.")`,
      indices: ['Remplace les deux <code>if</code> du joueur de droite par ceux de l’animation.', 'La boucle peut continuer tant que personne n’a 3 points : <code>while points_a < 3 and points_b < 3:</code>', 'Après la boucle, regarde qui a 3 points.'],
      solution: debut + match('while points_a < 3 and points_b < 3:', robot) + '\nif points_a == 3:\n    print("Gagné")\nelse:\n    print("Perdu")' },
  ],
}
