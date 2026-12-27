import { PILOTES } from './_pilotes.js'
const enListe = (nom, lignes) => `${nom} = [\n${lignes.map((l) => `    "${l}",`).join('\n')}\n]\n`
const FANTOME = ['00111100', '01111110', '11011011', '11111111', '11111111', '11111111', '11111111', '10100101']
const PAS1 = ['00111100', '00111100', '00011000', '01111110', '01011010', '00011000', '00100100', '01000010']
const PAS2 = ['00111100', '00111100', '00011000', '00111100', '00111100', '00011000', '00011000', '00011000']
const CANARD = ['00011100', '00010110', '00011111', '10011100', '11111110', '11111110', '01111100', '00101000']
const tampon = (image, x, y, t = 5, couleur = 'navy') => image.flatMap((l, j) => [...l].flatMap((c, i) => (c === '1' ? [['r', x + i * t, y + j * t, t, t, couleur]] : [])))
const dessiner = `def dessiner(image, x, y):
    for l in range(8):
        for c in range(8):
            if image[l][c] == "1":
                rectangle(x + c * 5, y + l * 5, 5, 5, "navy")
`
const OUTILS = PILOTES + `
def forme(image):
    "Carrés de 5 sur 5 visibles : (coin en haut à gauche, dessin)."
    p = [(a["x"], a["y"]) for a in image if a["t"] == "rect" and a["l"] == 5 and a["h"] == 5]
    if not p:
        return None, frozenset()
    x, y = min(a for a, _ in p), min(b for _, b in p)
    return (x, y), frozenset((round((a - x) / 5), round((b - y) / 5)) for a, b in p)
def modele(image):
    p = [(c, l) for l in range(8) for c in range(8) if image[l][c] == "1"]
    x, y = min(a for a, _ in p), min(b for _, b in p)
    return (x * 5, y * 5), frozenset((a - x, b - y) for a, b in p)
`
export default {
  id: 'sprites',
  titre: 'Des personnages vivants',
  resume: 'Dessiner et animer un héros',
  code: `def dessiner(image, x, y):
    for l in range(8):
        for c in range(8):
            if image[l][c] == "1":
                rectangle(x+c*5, y+l*5,
                          5, 5, "navy")
n = 0
while True:
    effacer()
    if n % 10 < 5:
        dessiner(pas1, 100, 100)
    else:
        dessiner(pas2, 100, 100)
    pause(0.03)
    n = n + 1`,
  etapes: [
    { texte: 'Finis les ronds et les carrés ! Un personnage de jeu est une petite image de pixels. On l’appelle un <b>sprite</b>.',
      scene: { t: { type: 'toile', x: 400, y: 220, formes: tampon(PAS1, 100, 50, 25) } } },
    { ligne: 1, texte: 'On range le dessin dans une <b>fonction</b>, comme un tampon : on lui donne l’image et l’endroit, <code>x</code> et <code>y</code>.',
      scene: { t: { formes: tampon(PAS1, 60, 60, 10) } } },
    { ligne: 5, texte: 'Chaque pixel est décalé de <code>x</code> et de <code>y</code>. En changeant ces deux nombres, on tamponne le héros où on veut.',
      scene: { t: { formes: [...tampon(PAS1, 60, 60, 10), ...tampon(PAS1, 260, 160, 10)] } } },
    { texte: 'Pour le faire marcher, il faut <b>deux images</b> : jambes écartées, <code>pas1</code>, et jambes serrées, <code>pas2</code>.',
      scene: { t: { formes: [...tampon(PAS1, 60, 90, 14), ...tampon(PAS2, 230, 90, 14)] } } },
    { ligne: 7, texte: '<code>n</code> compte les images du jeu : 0, 1, 2, 3… Il augmente de 1 à chaque tour.',
      scene: { t: { x: 270, formes: tampon(PAS1, 130, 80, 16) }, b: { type: 'boite', x: 660, y: 130, nom: 'n', valeur: '3' } } },
    { ligne: 10, texte: '<code>n % 10</code> va de 0 à 9, puis recommence. De 0 à 4, on montre <code>pas1</code>…',
      scene: { q: { type: 'question', x: 660, y: 300, texte: '3 % 10 < 5 ?', reponse: 'oui' } } },
    { ligne: 13, texte: '… et de 5 à 9, on montre <code>pas2</code>. Il marche !',
      scene: { b: { valeur: '17' }, q: { texte: '17 % 10 < 5 ?', reponse: 'non' }, t: { formes: tampon(PAS2, 130, 80, 16) } } },
  ],
  missions: [
    { titre: 'Le tampon à fantômes', ecran: true,
      consigne: 'Écris la fonction <code>dessiner(image, x, y)</code> : elle dessine l’image avec des carrés de <b>5 sur 5</b>, à partir du point (x, y). Utilise-la pour poser trois fantômes : en (20, 30), en (180, 130) et en (320, 220).',
      depart: 'from pixel import *\n\n' + enListe('fantome', FANTOME) + '\ndef dessiner(image, x, y):\n',
      controle: OUTILS + `
exige(compte("FunctionDef") >= 1, "Écris la fonction dessiner.")
r = essai()
exige(callable(r.variables.get("dessiner")), "Je ne trouve pas la fonction dessiner.")
f = r.variables.get("fantome")
exige(isinstance(f, list) and len(f) == 8 and all(len(l) == 8 for l in f), "Garde l'image du fantôme : 8 lignes de 8 chiffres.")
exige(r.formes, "L'écran est vide. As-tu appelé ta fonction ?")
def verifie(r, x, y):
    for l in range(8):
        for c in range(8):
            plein = r.couleur(x + c * 5 + 2, y + l * 5 + 2) != "white"
            exige(plein == (f[l][c] == "1"), f"Le fantôme en ({x}, {y}) n'est pas bien dessiné : regarde le pixel de la ligne {l}, colonne {c}. Il doit être en x + {c} * 5, y + {l} * 5.")
r2 = essai(programme=code + "\\neffacer()\\ndessiner(fantome, 105, 55)\\n")
verifie(r2, 105, 55)
exige(r2.couleur(200, 200) == "white" and r2.couleur(22, 60) == "white", "Ta fonction doit dessiner un seul fantôme, à l'endroit demandé.")
for x, y in [(20, 30), (180, 130), (320, 220)]:
    exige(any(r.couleur(x + c * 5 + 2, y + l * 5 + 2) != "white" for l in range(8) for c in range(8)), f"Ta fonction marche ! Il manque le fantôme en ({x}, {y}).")
    verifie(r, x, y)`,
      indices: ['C’est ton programme de pixel art, rangé dans une fonction.', 'Le pixel de la colonne <code>c</code> et de la ligne <code>l</code> commence en <code>x + c * 5</code> et <code>y + l * 5</code>.', 'Après la fonction, appelle-la trois fois : <code>dessiner(fantome, 20, 30)</code>'],
      solution: 'from pixel import *\n\n' + enListe('fantome', FANTOME) + '\n' + dessiner + '\ndessiner(fantome, 20, 30)\ndessiner(fantome, 180, 130)\ndessiner(fantome, 320, 220)' },
    { titre: 'Il marche !', ecran: true,
      consigne: 'Le héros part de (20, 200) et avance de <b>2</b> par image. Il change de dessin toutes les <b>5 images</b> : 5 fois <code>pas1</code>, 5 fois <code>pas2</code>, et ainsi de suite. Quand <code>x</code> dépasse 400, il revient à <b>-40</b>.',
      depart: 'from pixel import *\n\n' + enListe('pas1', PAS1) + enListe('pas2', PAS2) + '\n' + dessiner + '\nx = 20\nn = 0\n',
      controle: OUTILS + `
r = essai(images=280)
im = film(r, 280)
m = {modele(r.variables[nom])[1]: (nom, modele(r.variables[nom])[0]) for nom in ("pas1", "pas2")}
vus, xs = [], []
for i in im:
    coin, dessin = forme(i)
    exige(coin, "Je ne vois pas le héros à chaque image.")
    exige(dessin in m, "Le héros est mal dessiné. As-tu effacé l'écran ? Un seul des deux dessins doit être visible à la fois.")
    nom, decalage = m[dessin]
    vus.append(nom)
    xs.append(coin[0] - decalage[0])
exige(xs[0] in (20, 22), f"Le héros doit partir de x = 20, pas de {xs[0]}.")
exige(xs[10] - xs[0] == 20, "Le héros doit avancer de 2 par image.")
exige(len(set(vus)) == 2, "Le héros glisse sans bouger les jambes : montre pas1, puis pas2.")
suites, k = [], 1
for a, b in zip(vus, vus[1:]):
    if a == b:
        k += 1
    else:
        suites.append(k)
        k = 1
exige(set(suites[1:]) == {5}, f"Chaque dessin doit rester 5 images. Ici, un dessin reste {next((s for s in suites[1:] if s != 5), 0)} image(s).")
exige(max(xs) <= 404 and min(xs) <= -36, "Quand x dépasse 400, le héros doit revenir à x = -40.")`,
      indices: ['Dans la boucle : efface, choisis le dessin, fais la pause, puis change <code>x</code> et <code>n</code>.', '<code>if n % 10 < 5:</code>, dessine <code>pas1</code>. Sinon, dessine <code>pas2</code>.'],
      solution: 'from pixel import *\n\n' + enListe('pas1', PAS1) + enListe('pas2', PAS2) + '\n' + dessiner + '\nx = 20\nn = 0\nwhile True:\n    effacer()\n    if n % 10 < 5:\n        dessiner(pas1, x, 200)\n    else:\n        dessiner(pas2, x, 200)\n    pause(0.03)\n    n = n + 1\n    x = x + 2\n    if x > 400:\n        x = -40' },
    { titre: 'Énigme : le canard fait demi-tour', ecran: true,
      consigne: 'Le canard part de (180, 130) et regarde à <b>droite</b>. Avec les flèches gauche et droite, il avance de <b>4</b> par image. Quand il va à gauche, il doit <b>regarder à gauche</b> ! Quand on lâche tout, il garde sa direction. Tu n’as qu’une seule image…',
      depart: 'from pixel import *\n\n' + enListe('canard', CANARD) + '\n' + dessiner + '\nx = 180\n',
      controle: OUTILS + `
C = ${JSON.stringify(CANARD)}
exige(all(code.count('"' + l + '"') <= C.count(l) for l in C), "N'ajoute pas une deuxième image : retourne celle que tu as.")
D, G = modele(C)[1], modele([l[::-1] for l in C])[1]
def suite(appuis, n=30):
    s = []
    for i in film(essai(images=n, appuis=appuis), n):
        coin, dessin = forme(i)
        exige(coin, "Je ne vois pas le canard à chaque image.")
        exige(dessin in (D, G), "Le canard est mal dessiné. Pense à effacer, et vérifie que tous ses pixels sont là : le premier est le numéro 0, le dernier le numéro 7.")
        s.append((coin[0], "droite" if dessin == D else "gauche"))
    return s
s = suite([])
exige(set(s) == {(180, "droite")}, "Au début, le canard doit rester en x = 180 et regarder à droite.")
s = suite([["droite"]] * 30)
exige(s[10][0] - s[9][0] == 4, "Avec la flèche droite, le canard doit avancer de 4 par image.")
exige(s[-1][1] == "droite", "Quand il va à droite, le canard doit regarder à droite.")
s = suite([["gauche"]] * 10)
exige(s[8][0] - s[7][0] == -4, "Avec la flèche gauche, le canard doit reculer de 4 par image.")
exige(s[8][1] == "gauche", "Quand il va à gauche, le canard doit regarder à gauche.")
exige(s[-1][1] == "gauche", "Quand on lâche la flèche gauche, le canard doit continuer à regarder à gauche.")
s = suite([["gauche"]] * 8 + [["droite"]] * 8)
exige(s[-1][1] == "droite", "Après être allé à gauche puis à droite, il doit de nouveau regarder à droite.")`,
      indices: ['Souviens-toi du poisson dans le miroir : la colonne <code>c</code> montre le pixel <code>7 - c</code>.', 'Écris une deuxième fonction, <code>dessiner_miroir</code>, avec <code>image[l][7 - c]</code>.', 'Une variable <code>sens</code> retient la direction. Elle change seulement quand une flèche est enfoncée.'],
      solution: 'from pixel import *\n\n' + enListe('canard', CANARD) + '\n' + dessiner + '\n' + dessiner.replace('dessiner(', 'dessiner_miroir(').replace('image[l][c]', 'image[l][7 - c]') + '\nx = 180\nsens = "droite"\nwhile True:\n    effacer()\n    if sens == "droite":\n        dessiner(canard, x, 130)\n    else:\n        dessiner_miroir(canard, x, 130)\n    pause(0.03)\n    if appuyee("droite"):\n        x = x + 4\n        sens = "droite"\n    if appuyee("gauche"):\n        x = x - 4\n        sens = "gauche"' },
  ],
}
