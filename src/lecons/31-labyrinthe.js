const PLAN = ['##########', '#   #    #', '# # # ## #', '# #   #  #', '# ##### ##', '#       S#', '##########']
const plan = 'plan = [\n' + PLAN.map((l) => `    "${l}",`).join('\n') + '\n]\n'
const murs = PLAN.flatMap((l, y) => [...l].flatMap((c, x) => (c === '#' ? [['r', x * 40, y * 40, 40, 40, '#14213d']] : c === 'S' ? [['r', x * 40, y * 40, 40, 40, '#2fb65d']] : [])))
const joueur = (x, y) => ['c', x * 40 + 20, y * 40 + 20, 15, '#ff5d4d']
const dessin = `    effacer()
    for ligne in range(7):
        for colonne in range(10):
            case = plan[ligne][colonne]
            if case == "#":
                rectangle(colonne * 40, ligne * 40, 40, 40, "navy")
            if case == "S":
                rectangle(colonne * 40, ligne * 40, 40, 40, "green")
`
const mouvement = `    t = touche()
    nx = x
    ny = y
    if t == "droite":
        nx = x + 1
    if t == "gauche":
        nx = x - 1
    if t == "haut":
        ny = y - 1
    if t == "bas":
        ny = y + 1
`
// Outils communs aux contrôles. Ils lisent le plan de l’enfant, qui peut donc dessiner le sien.
const outils = `
def lire_plan(r):
    p = r.variables.get("plan")
    exige(isinstance(p, list) and p, "Garde la variable plan.")
    return p
def case(r):
    c = r.dernier("cercle")
    exige(c, "Je ne vois pas le joueur : dessine-le avec cercle.")
    return int(c["x"] // 40), int(c["y"] // 40)
def chemin(p):
    from collections import deque
    file, vus = deque([(1, 1, [])]), {(1, 1)}
    while file:
        x, y, t = file.popleft()
        if p[y][x] == "S":
            return t
        for nom, dx, dy in [("droite", 1, 0), ("gauche", -1, 0), ("haut", 0, -1), ("bas", 0, 1)]:
            n = (x + dx, y + dy)
            if p[n[1]][n[0]] != "#" and n not in vus:
                vus.add(n)
                file.append((*n, t + [nom]))
    exige(False, "Ton plan n'a pas de chemin entre le départ (1, 1) et la sortie S.")
`
export default {
  id: 'labyrinthe',
  titre: 'Le labyrinthe',
  resume: 'Ton grand jeu du niveau 3',
  code: `from pixel import *

plan = ["#####",
        "#   #",
        "#####"]
for y in range(3):
    for x in range(5):
        if plan[y][x] == "#":
            rectangle(x * 40, y * 40,
                      40, 40, "navy")`,
  etapes: [
    { texte: 'Voici ton projet : un labyrinthe avec l’écran, le clavier, le son et un record gardé dans un fichier. Tout le niveau 3 en un seul jeu !',
      scene: { t: { type: 'toile', x: 400, y: 220, formes: [...murs, joueur(1, 1)] } } },
    { ligne: 3, texte: 'Le plan est une liste de textes. Un <code>#</code> est un mur, un espace est un passage. On peut dessiner un niveau juste en l’écrivant !',
      scene: { t: null, a: { type: 'lettres', x: 330, y: 90, texte: '#####' }, b: { type: 'lettres', x: 330, y: 200, texte: '#   #' }, c: { type: 'lettres', x: 330, y: 310, texte: '#####' } } },
    { ligne: 8, texte: '<code>plan[y][x]</code> : d’abord la <b>ligne</b> y, puis la <b>lettre</b> x dans cette ligne. Ici, <code>plan[1][0]</code> est un mur.',
      scene: { b: { actif: 0 } } },
    { ligne: 8, texte: 'Et <code>plan[1][1]</code> est un espace : on peut passer.', scene: { b: { actif: 1 } } },
    { ligne: 9, texte: 'Chaque case mesure 40 points. La case x commence donc à <code>x * 40</code> sur l’écran.',
      scene: { a: null, b: null, c: null, t: { type: 'toile', x: 400, y: 220, formes: [...murs.filter((m) => m[2] < 40)] } } },
    { texte: 'Pour bouger, on calcule d’abord la case où le joueur <b>voudrait</b> aller. Si ce n’est pas un mur, il y va. Sinon, il reste sur place.',
      scene: { t: { formes: [...murs, joueur(1, 2)] } } },
  ],
  missions: [
    { titre: 'Dessiner le plan', ecran: true,
      consigne: 'Dessine le labyrinthe : un carré de <b>40 sur 40</b> pour chaque <code>#</code>, et un carré d’une <b>autre couleur</b> pour la sortie <code>S</code>. Le plan a 7 lignes et 10 colonnes.',
      depart: 'from pixel import *\n\n' + plan + '\n',
      controle: outils + `
r = essai()
p = lire_plan(r)
exige(r.formes, "L'écran est vide. Utilise rectangle.")
exige(compte("For") >= 2, "Utilise une boucle dans une boucle pour visiter toutes les cases.")
vues = {}
for l, ligne in enumerate(p):
    for c, signe in enumerate(ligne):
        coins = {r.couleur(c * 40 + dx, l * 40 + dy) for dx in (3, 20, 36) for dy in (3, 20, 36)}
        exige(len(coins) == 1, f"La case ligne {l}, colonne {c} n'est pas remplie d'une seule couleur. Chaque case mesure 40 sur 40.")
        vues.setdefault(signe, set()).update(coins)
exige(all(len(v) == 1 for v in vues.values()), "Des cases du même genre n'ont pas la même couleur. Vérifie l'ordre : plan[ligne][colonne].")
exige(vues["#"] != vues[" "], "On ne voit pas la différence entre les murs et les passages.")
exige(vues.get("S") not in (vues["#"], vues[" "]), "La sortie S doit avoir sa propre couleur.")`,
      indices: ['La grande boucle visite les 7 lignes, la petite les 10 colonnes.', '<code>plan[ligne][colonne]</code> donne le signe de la case.', 'Le carré commence à <code>colonne * 40</code> pour x et <code>ligne * 40</code> pour y.'],
      solution: 'from pixel import *\n\n' + plan + '\n' + dessin.replace(/^ {4}/gm, '') },
    { titre: 'Gare aux murs !', ecran: true,
      consigne: 'Le joueur est un <code>cercle</code> au centre de sa case. Il commence à la colonne 1, ligne 1, et bouge d’une case avec les flèches. Les murs <b>l’arrêtent</b>. Reprends ton dessin de la mission d’avant.',
      depart: 'from pixel import *\n\n' + plan + '\nx = 1\ny = 1\n',
      controle: outils + `
exige(compte("touche") >= 1, "Attends une touche avec touche().")
r = essai()
p = lire_plan(r)
exige(case(r) == (1, 1), "Au début, le joueur doit être au centre de la case colonne 1, ligne 1. Le centre est à x * 40 + 20.")
exige(any(a["t"] == "rect" for a in r.image), "Le labyrinthe a disparu : redessine-le à chaque tour, avant le joueur.")
r = essai(touches=["gauche"])
exige(case(r) == (1, 1), "Le joueur est entré dans un mur ! Regarde la case où il veut aller avant de le déplacer.")
r = essai(touches=["haut", "gauche", "haut"])
exige(case(r) == (1, 1), "Les murs du haut et de gauche doivent arrêter le joueur.")
DIR = {"droite": (1, 0), "gauche": (-1, 0), "haut": (0, -1), "bas": (0, 1)}
c = chemin(p)[:-1]
for touches in [c[:1], c[: len(c) // 2], c, ["bas"] * 9 + ["droite"] * 3 + ["haut"] * 9 + ["gauche"] * 2]:
    x = y = 1
    for t in touches:
        dx, dy = DIR[t]
        if p[y + dy][x + dx] == "S":
            break
        if p[y + dy][x + dx] != "#":
            x, y = x + dx, y + dy
    else:
        r = essai(touches=touches)
        exige(case(r) == (x, y), f"Après {', '.join(touches)}, le joueur devrait être colonne {x}, ligne {y}. Il est colonne {case(r)[0]}, ligne {case(r)[1]}.")`,
      indices: ['Dans <code>while True:</code>, efface, dessine le plan, dessine le joueur, puis attends une touche.', 'Prépare la nouvelle case dans <code>nx</code> et <code>ny</code>, sans bouger tout de suite.', 'Bouge seulement si <code>plan[ny][nx] != "#"</code>.'],
      solution: 'from pixel import *\n\n' + plan + '\nx = 1\ny = 1\nwhile True:\n' + dessin + '    cercle(x * 40 + 20, y * 40 + 20, 15, "red")\n' + mouvement + '    if plan[ny][nx] != "#":\n        x = nx\n        y = ny' },
    { titre: 'La sortie et le record', ecran: true, fichiers: { 'labyrinthe.txt': '999' },
      consigne: 'Termine ton jeu ! Compte les <b>déplacements</b> réussis dans la variable <code>pas</code>. Sur la sortie <code>S</code>, la partie s’arrête : joue une note et affiche <samp>Gagné</samp>. Si <code>pas</code> est <b>plus petit</b> que le record de <code>labyrinthe.txt</code>, enregistre-le dans le fichier.',
      depart: 'from pixel import *\n\n' + plan + '\nx = 1\ny = 1\npas = 0\n',
      controle: outils + `
r = essai(fichiers={"labyrinthe.txt": "999"})
p = lire_plan(r)
c = chemin(p)
exige(not r.montre("gagné"), "Gagné ne doit s'afficher qu'à la sortie.")
r = essai(touches=c[:-1], fichiers={"labyrinthe.txt": "999"})
exige(not r.montre("gagné"), "Gagné s'affiche avant d'arriver sur la sortie.")
r = essai(touches=c, fichiers={"labyrinthe.txt": "999"})
exige(r.montre("gagné"), "Quand le joueur arrive sur la case S, il faut afficher Gagné.")
exige(r.notes, "Joue une note pour fêter la victoire.")
exige(r.variables.get("pas") == len(c), f"J'ai fait {len(c)} déplacements, mais la variable pas contient {r.variables.get('pas')}.")
exige(r.fichiers.get("labyrinthe.txt", "").strip() == str(len(c)), f"Le nouveau record est {len(c)}, mais le fichier contient « {r.fichiers.get('labyrinthe.txt', '').strip()} ».")
r = essai(touches=["gauche"] + c, fichiers={"labyrinthe.txt": "999"})
exige(r.variables.get("pas") == len(c), "Foncer dans un mur ne doit pas compter comme un déplacement.")
r = essai(touches=c, fichiers={"labyrinthe.txt": "2"})
exige(r.fichiers.get("labyrinthe.txt", "").strip() == "2", "Le record était de 2 pas : il n'est pas battu, le fichier ne doit pas changer.")`,
      indices: ['La boucle peut continuer tant qu’on n’est pas sorti : <code>while plan[y][x] != "S":</code>', 'Ajoute 1 à <code>pas</code> au même endroit que <code>x = nx</code>.', 'Après la boucle : la note, « Gagné », puis le fichier, comme dans la mission « Le record ».'],
      solution: 'from pixel import *\n\n' + plan + '\nx = 1\ny = 1\npas = 0\nwhile plan[y][x] != "S":\n' + dessin + '    cercle(x * 40 + 20, y * 40 + 20, 15, "red")\n' + mouvement + '    if plan[ny][nx] != "#":\n        x = nx\n        y = ny\n        pas = pas + 1\n\nnote("do2", 0.5)\nprint("Gagné en", pas, "pas")\nwith open("labyrinthe.txt") as f:\n    record = int(f.read())\nif pas < record:\n    with open("labyrinthe.txt", "w") as f:\n        f.write(str(pas))\n    print("Nouveau record")' },
  ],
}
