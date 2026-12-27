const balle = (x) => [['c', x, 150, 20, 'red']]
export default {
  id: 'clavier',
  titre: 'Prendre les commandes',
  resume: 'Réagir au clavier',
  code: `from pixel import *

x = 200
while True:
    effacer("white")
    cercle(x, 150, 20, "red")
    t = touche()
    if t == "droite":
        x = x + 20`,
  etapes: [
    { texte: 'Avec <code>input</code>, il faut taper un mot puis Entrée. Dans un jeu, on veut réagir <b>dès qu’une touche est enfoncée</b>.',
      scene: { k: { type: 'clavier', x: 150, y: 260 }, t: { type: 'toile', x: 560, y: 220, formes: [] } } },
    { ligne: 3, texte: 'La variable <code>x</code> retient où se trouve la balle.',
      scene: { b: { type: 'boite', x: 150, y: 100, nom: 'x', valeur: '200', mini: true } } },
    { ligne: 4, texte: '<code>while True</code> est une boucle qui ne finit jamais. C’est le cœur de tous les jeux ! Pour l’arrêter, utilise le bouton <b>Stop</b>.', scene: {} },
    { ligne: 6, texte: 'À chaque tour : on efface, puis on dessine la balle à sa place.', scene: { t: { formes: balle(200) } } },
    { ligne: 7, texte: '<code>touche()</code> attend une touche et donne son nom : <code>"haut"</code>, <code>"bas"</code>, <code>"gauche"</code>, <code>"droite"</code>, <code>"espace"</code>, ou une lettre comme <code>"a"</code>.',
      scene: { k: { active: 'droite' } } },
    { ligne: 9, texte: 'C’est la flèche droite : on ajoute 20 à <code>x</code>.', scene: { b: { valeur: '220' } } },
    { ligne: 6, texte: 'La boucle recommence : on efface l’ancienne balle, et on la redessine un peu plus loin. Ça bouge !',
      scene: { k: { active: null }, t: { formes: balle(220) } } },
    { ligne: 6, texte: 'Une touche de plus, un pas de plus. À toi de piloter !',
      scene: { k: { active: 'droite' }, b: { valeur: '240' }, t: { formes: balle(240) } } },
  ],
  missions: [
    { titre: 'Gauche, droite', ecran: true,
      consigne: 'Dessine un <code>cercle</code> au milieu de l’écran, au point (200, 150). Il avance de <b>20</b> avec la flèche droite et recule de <b>20</b> avec la flèche gauche.',
      depart: 'from pixel import *\n\nx = 200\n',
      controle: `
exige(compte("touche") >= 1, "Attends une touche avec touche().")
exige(compte("While") >= 1, "Il faut une boucle while True pour jouer plusieurs coups.")
for touches, but in [([], 200), (["droite"], 220), (["gauche"], 180), (["droite", "droite", "droite"], 260), (["gauche", "droite", "gauche", "gauche"], 160), (["a"], 200)]:
    r = essai(touches=touches)
    c = r.dernier("cercle")
    exige(c, "Je ne vois pas de cercle à l'écran.")
    exige(round(c["x"]) == but and round(c["y"]) == 150, f"Après les touches [{', '.join(touches)}], le cercle devrait être au point ({but}, 150), mais il est en ({c['x']}, {c['y']}).")
    exige(len([a for a in r.image if a["t"] == "cercle"]) == 1, "Je vois plusieurs cercles : efface l'écran au début de chaque tour.")`,
      indices: ['Dans la boucle, il y a quatre moments : effacer, dessiner, attendre une touche, changer <code>x</code>.', 'Aller à gauche, c’est enlever 20 à <code>x</code>.'],
      solution: 'from pixel import *\n\nx = 200\nwhile True:\n    effacer()\n    cercle(x, 150, 20, "red")\n    t = touche()\n    if t == "droite":\n        x = x + 20\n    if t == "gauche":\n        x = x - 20' },
    { titre: 'Ne sors pas de l’écran !', ecran: true,
      consigne: 'Le cercle part de (200, 150) et bouge maintenant dans les <b>quatre directions</b>, de 20 en 20. Il ne doit <b>jamais sortir</b> : son centre reste entre 0 et 400 pour x, et entre 0 et 300 pour y.',
      depart: 'from pixel import *\n\nx = 200\ny = 150\n',
      controle: `
exige(compte("touche") >= 1, "Attends une touche avec touche().")
def ou(touches):
    c = essai(touches=touches).dernier("cercle")
    exige(c, "Je ne vois pas de cercle à l'écran.")
    return round(c["x"]), round(c["y"])
for t, but in [("droite", (220, 150)), ("gauche", (180, 150)), ("haut", (200, 130)), ("bas", (200, 170))]:
    exige(ou([t]) == but, f"Après la touche {t}, le cercle devrait être en {but}, mais il est en {ou([t])}. Rappel : y descend !")
for t in ["droite", "gauche", "haut", "bas"]:
    x, y = ou([t] * 30)
    exige(0 <= x <= 400 and 0 <= y <= 300, f"En appuyant 30 fois sur {t}, le cercle est sorti de l'écran : il est en ({x}, {y}).")
    exige(max(abs(x - 200) / 200, abs(y - 150) / 150) >= 0.7, f"Le cercle s'arrête trop tôt quand on appuie sur {t}. Il doit pouvoir aller près du bord.")
exige(ou(["droite"] * 30 + ["gauche"])[0] < ou(["droite"] * 30)[0], "Une fois au bord, le cercle doit pouvoir repartir dans l'autre sens.")`,
      indices: ['Monter, c’est enlever 20 à <code>y</code>, car y descend.', 'On ne bouge que s’il reste de la place : <code>if t == "droite" and x < 380:</code>', 'Fais pareil pour les trois autres côtés, avec <code>x > 20</code>, <code>y > 20</code> et <code>y < 280</code>.'],
      solution: 'from pixel import *\n\nx = 200\ny = 150\nwhile True:\n    effacer()\n    cercle(x, y, 20, "red")\n    t = touche()\n    if t == "droite" and x < 380:\n        x = x + 20\n    if t == "gauche" and x > 20:\n        x = x - 20\n    if t == "haut" and y > 20:\n        y = y - 20\n    if t == "bas" and y < 280:\n        y = y + 20' },
    { titre: 'Énigme : la serrure secrète', ecran: true,
      consigne: 'Une vieille serrure s’ouvre avec 4 touches :<br><i>« Regarde deux fois le ciel, puis tes pieds, et enfin la main qui tient le cœur. »</i><br>Lis <b>4 touches</b>, puis affiche <samp>Ouverte</samp> ou <samp>Bloquée</samp>. (Le cœur est à gauche.)',
      depart: 'from pixel import *\n\n',
      controle: `
exige(compte("touche") >= 1, "Lis les touches avec touche().")
bon = ["haut", "haut", "bas", "gauche"]
r = essai(touches=bon)
exige(r.montre("ouverte") and not r.montre("bloquée"), "Avec les 4 bonnes touches, il faut afficher Ouverte. Relis bien l'énigme : ciel, ciel, pieds, cœur.")
for faux in [["haut", "bas", "haut", "gauche"], ["haut", "haut", "bas", "droite"], ["bas", "haut", "bas", "gauche"], ["a", "b", "c", "d"]]:
    r = essai(touches=faux)
    exige(r.montre("bloquée") and not r.montre("ouverte"), f"Avec les touches {', '.join(faux)}, la serrure doit rester Bloquée. Attends bien 4 touches avant de répondre.")`,
      indices: ['Le ciel, c’est <code>"haut"</code>. Et les pieds ?', 'Range les 4 touches dans une liste, avec une boucle et <code>append(touche())</code>.', 'On peut comparer deux listes entières avec <code>==</code>.'],
      solution: 'from pixel import *\n\nsecret = ["haut", "haut", "bas", "gauche"]\nessais = []\nfor i in range(4):\n    essais.append(touche())\nif essais == secret:\n    print("Ouverte")\nelse:\n    print("Bloquée")' },
  ],
}
