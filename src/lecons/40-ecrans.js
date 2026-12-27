import { PILOTES } from './_pilotes.js'
const boite = (valeur) => ({ type: 'jeton', x: 640, y: 110, texte: `"${valeur}"`, genre: 'texte' })
export default {
  id: 'ecrans',
  titre: 'Les écrans du jeu',
  resume: 'Titre, pause et rejouer',
  code: `from pixel import *
ecran = "titre"
x = 0
while True:
    effacer()
    if ecran == "titre":
        ecrire("Appuie sur espace", 60, 130)
        if appuyee("espace"):
            ecran = "jeu"
    elif ecran == "jeu":
        cercle(x, 150, 20, "red")
        x = x + 5
        if x > 400:
            ecran = "fin"
    pause(0.03)`,
  etapes: [
    { texte: 'Un vrai jeu a plusieurs <b>écrans</b> : le titre, le jeu, la fin… Comment le programme sait-il lequel montrer ?',
      scene: { t: { type: 'toile', x: 270, y: 220, formes: [['t', 90, 110, 'Mon super jeu']] } } },
    { ligne: 2, texte: 'Une variable s’en souvient ! Ici, <code>ecran</code> contient <code>"titre"</code>. On dit que c’est l’<b>état</b> du jeu.',
      scene: { e: boite('titre'), n: { type: 'etiquette', x: 640, y: 210, nom: 'état', dx: 0, dy: -68 } } },
    { ligne: 6, texte: 'La boucle tourne toujours, mais elle ne fait que la partie qui correspond à l’état. Ici, le titre.',
      scene: { t: { formes: [['t', 65, 110, 'Appuie sur espace']] } } },
    { ligne: 9, texte: 'On appuie sur espace : l’état devient <code>"jeu"</code>.',
      scene: { e: boite('jeu') } },
    { ligne: 11, texte: 'À l’image suivante, la condition du titre est fausse. C’est la partie du jeu qui tourne.',
      scene: { t: { formes: [['c', 150, 150, 20, 'red']] } } },
    { ligne: 14, texte: 'La balle sort de l’écran : l’état devient <code>"fin"</code>.', scene: { t: { formes: [] }, e: boite('fin') } },
    { texte: 'Il reste à dessiner l’écran de fin, avec un autre <code>elif</code>. Tous les jeux que tu connais fonctionnent comme ça.',
      scene: { t: { formes: [['t', 170, 110, 'Fin']] } } },
  ],
  missions: [
    { titre: 'Du titre à la fin', ecran: true,
      consigne: 'Fais un jeu avec trois écrans :<ul><li><b>titre</b> : un texte de ton choix. <b>Espace</b> lance le jeu</li><li><b>jeu</b> : un <code>cercle</code> part de <code>x = 0</code> et avance de 5 par image</li><li><b>fin</b> : quand <code>x</code> dépasse 400, on ne voit plus que le mot <samp>Fin</samp>, écrit avec <code>ecrire</code></li></ul>',
      depart: 'from pixel import *\n\necran = "titre"\nx = 0\n',
      controle: PILOTES + `
def textes(i):
    return " ".join(simple(a["texte"]) for a in i if a["t"] == "texte")
im = film(essai(images=120), 120)
exige(all(textes(i) for i in im), "Sans appuyer sur espace, le titre doit rester affiché. Utilise ecrire.")
exige(not any(rond(i) for i in im), "Sur l'écran titre, la balle ne doit pas encore être là.")
im = film(essai(images=140, appuis=[[]] * 10 + [["espace"]]), 140)
k = [n for n, i in enumerate(im) if rond(i)]
exige(k, "Après espace, le jeu doit commencer : je devrais voir le cercle.")
exige(k[0] >= 9 and k[0] <= 14, "Le jeu doit commencer dès qu'on appuie sur espace.")
exige(rond(im[k[0]])["x"] <= 5, "Le cercle doit partir de x = 0. Il ne doit pas avancer pendant le titre.")
exige(len(k) > 20 and rond(im[k[5]])["x"] - rond(im[k[4]])["x"] == 5, "Le cercle doit avancer de 5 par image, même si on relâche espace.")
exige(textes(im[k[5]]) != textes(im[0]), "Le titre est encore affiché pendant le jeu.")
exige(not rond(im[-1]), "À la fin, le cercle ne doit plus être dessiné.")
exige("fin" in textes(im[-1]).split() or "fin" in textes(im[-1]), "Quand x dépasse 400, écris « Fin » avec ecrire.")
exige(not any("fin" in textes(i).split() for i in im[:k[-1]]), "« Fin » s'affiche trop tôt.")`,
      indices: ['Une seule boucle <code>while True</code> suffit, avec <code>if ecran == "titre":</code>, puis <code>elif ecran == "jeu":</code>.', 'Dans la partie jeu : <code>if x > 400:</code>, l’état devient <code>"fin"</code>.', 'Mets <code>effacer()</code> au début de la boucle et <code>pause(0.03)</code> à la fin, en dehors des <code>if</code>.'],
      solution: 'from pixel import *\n\necran = "titre"\nx = 0\nwhile True:\n    effacer()\n    if ecran == "titre":\n        ecrire("Appuie sur espace", 60, 130)\n        if appuyee("espace"):\n            ecran = "jeu"\n    elif ecran == "jeu":\n        cercle(x, 150, 20, "red")\n        x = x + 5\n        if x > 400:\n            ecran = "fin"\n    else:\n        ecrire("Fin", 170, 130)\n    pause(0.03)' },
    { titre: 'On rejoue ?', ecran: true,
      consigne: 'Une balle tombe de <code>y = 0</code>, de <b>6</b> par image, et <code>score</code> gagne 1 à chaque image. Quand <code>y</code> dépasse 300, l’écran de fin affiche <samp>Perdu</samp> et le score. Avec <b>entrée</b>, on rejoue <b>depuis le début</b>. Attention à ne rien oublier !',
      depart: 'from pixel import *\n\necran = "jeu"\ny = 0\nscore = 0\n',
      controle: PILOTES + `
def perdu(i):
    return any("perdu" in simple(a["texte"]) for a in i if a["t"] == "texte")
r = essai(images=120)
im = film(r, 120)
exige(rond(im[0]) and rond(im[3])["y"] - rond(im[2])["y"] == 6, "La balle doit tomber de 6 par image.")
exige(perdu(im[-1]) and not perdu(im[10]), "Quand y dépasse 300, il faut écrire Perdu, et pas avant.")
s = r.variables.get("score")
exige(isinstance(s, int) and 48 <= s <= 53, f"Le score doit gagner 1 par image de jeu, et s'arrêter à la fin. Après une partie, il devrait valoir environ 51, pas {s}.")
exige(any(str(s) in str(a["texte"]) for a in im[-1] if a["t"] == "texte"), "Affiche aussi le score sur l'écran de fin.")
r = essai(images=90, appuis=[[]] * 70 + [["entrée"]])
im = r.images
exige(not perdu(im[-1]) and rond(im[-1]), "Avec la touche « entrée », une nouvelle partie doit commencer.")
exige(min(rond(i)["y"] for i in im[70:] if rond(i)) <= 12, "La balle doit repartir du haut : remets y à 0.")
exige(r.variables.get("score") <= 25, f"C'est une nouvelle partie, mais le score vaut déjà {r.variables.get('score')} : il faut aussi le remettre à 0.")
r = essai(images=170, appuis=[[]] * 70 + [["entrée"]] + [[]] * 69 + [["entrée"]])
exige(rond(r.images[-1]) and not perdu(r.images[-1]), "On doit pouvoir rejouer autant de fois qu'on veut.")
r = essai(images=20, appuis=[["entrée"]] * 20)
exige(rond(r.images[-1])["y"] > 60, "Pendant la partie, la touche entrée ne doit rien faire.")`,
      indices: ['Il y a deux états : <code>"jeu"</code> et <code>"fin"</code>.', 'Dans la partie fin : <code>if appuyee("entrée"):</code>, on repasse à <code>"jeu"</code>.', 'Rejouer, c’est remettre <b>toutes</b> les variables comme au début : <code>y</code>, et aussi <code>score</code>.'],
      solution: 'from pixel import *\n\necran = "jeu"\ny = 0\nscore = 0\nwhile True:\n    effacer()\n    if ecran == "jeu":\n        cercle(200, y, 20, "red")\n        y = y + 6\n        score = score + 1\n        if y > 300:\n            ecran = "fin"\n    else:\n        ecrire("Perdu", 160, 100)\n        ecrire(score, 180, 140)\n        if appuyee("entrée"):\n            ecran = "jeu"\n            y = 0\n            score = 0\n    pause(0.03)' },
    { titre: 'Énigme : pause !', ecran: true,
      consigne: 'Ajoute une pause à ce jeu : la touche <b>p</b> arrête la balle et affiche <samp>Pause</samp>. Un nouvel appui sur <b>p</b> la fait repartir. Attention, piège ! Quand tu appuies, ton doigt reste sur la touche pendant <b>plusieurs images</b>.',
      depart: 'from pixel import *\n\nx = 20\nvx = 5\nwhile True:\n    effacer()\n    cercle(x, 150, 20, "red")\n    pause(0.03)\n    x = x + vx\n    if x > 380 or x < 20:\n        vx = -vx\n',
      controle: PILOTES + `
def pauses(i):
    return any("pause" in simple(a["texte"]) for a in i if a["t"] == "texte")
im = film(essai(images=60), 60)
exige(all(rond(i) for i in im), "La balle doit toujours être visible.")
exige(rond(im[20])["x"] - rond(im[10])["x"] == 50 and not any(pauses(i) for i in im), "Sans appuyer sur p, la balle doit avancer normalement.")
for duree in (1, 4, 5):
    a = [["p"] if 10 <= n < 10 + duree or 40 <= n < 40 + duree else [] for n in range(70)]
    im = film(essai(images=70, appuis=a), 70)
    exige(all(rond(i) for i in im), "Pendant la pause, la balle doit rester visible.")
    x = [rond(i)["x"] for i in im]
    quand = f"J'ai appuyé sur p pendant {duree} image(s)"
    exige(len(set(x[18:39])) == 1, f"{quand}, et la balle ne reste pas arrêtée. Si p change l'état à chaque image, il change plusieurs fois ! Il faut réagir seulement au début de l'appui.")
    exige(all(pauses(i) for i in im[18:39]), "Pendant la pause, écris « Pause » avec ecrire.")
    exige(len(set(x[48:])) > 5, f"{quand}, puis encore une fois : la balle devrait repartir.")
    exige(not any(pauses(i) for i in im[48:]), "Quand le jeu repart, « Pause » doit disparaître.")`,
      indices: ['Un booléen <code>en_pause</code> suffit, avec <code>en_pause = not en_pause</code>. La balle avance seulement si <code>not en_pause</code>.', 'Pour repérer le <b>début</b> d’un appui, il faut savoir si la touche était déjà enfoncée à l’image d’avant. Garde cette réponse dans une variable <code>avant</code>.', '<code>if appuyee("p") and not avant:</code>, on bascule. Ensuite, <code>avant = appuyee("p")</code>.'],
      solution: 'from pixel import *\n\nx = 20\nvx = 5\nen_pause = False\navant = False\nwhile True:\n    effacer()\n    cercle(x, 150, 20, "red")\n    if en_pause:\n        ecrire("Pause", 160, 60)\n    pause(0.03)\n    p = appuyee("p")\n    if p and not avant:\n        en_pause = not en_pause\n    avant = p\n    if not en_pause:\n        x = x + vx\n        if x > 380 or x < 20:\n            vx = -vx' },
  ],
}
