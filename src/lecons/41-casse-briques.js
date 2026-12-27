import { PILOTES } from './_pilotes.js'
const mur = (sans = []) => Array.from({ length: 16 }, (_, i) => i).filter((i) => !sans.includes(i))
  .map((i) => ['r', (i % 8) * 50 + 1, 40 + Math.floor(i / 8) * 20, 48, 18, i < 8 ? '#ff5d4d' : '#ffc42e'])
const scene = (sans, x, y) => [...mur(sans), ['c', x, y, 10, 'red'], ['r', 170, 270, 60, 12, 'navy']]
const construire = `briques = []
for ligne in range(nb_lignes):
    for colonne in range(8):
        briques.append([colonne * 50, 40 + ligne * 20])
`
const jeu = (fin, tete = 'while True:') => `${tete}
    effacer()
    for b in briques:
        rectangle(b[0], b[1], 48, 18, "orange")
    cercle(x, y, 10, "red")
    rectangle(rx, 270, 60, 12, "navy")
    pause(0.03)
    if appuyee("droite") and rx < 336:
        rx = rx + 8
    if appuyee("gauche") and rx > 8:
        rx = rx - 8
    x = x + vx
    y = y + vy
    if x > 390 or x < 10:
        vx = -vx
    if y < 10:
        vy = -vy
    if y > 260 and y < 285 and vy > 0 and x > rx and x < rx + 60:
        vy = -vy
    for b in briques:
        if x > b[0] and x < b[0] + 50 and y > b[1] and y < b[1] + 20:
            briques.remove(b)
            vy = -vy
            score = score + 1
            bip("sol")
            break
${fin}`
const debut = 'x = 200\ny = 200\nvx = 4\nvy = -5\nrx = 170\nscore = 0\n'
export default {
  id: 'casse-briques',
  titre: 'Le casse-briques',
  resume: 'Ton grand jeu du niveau 4',
  code: `briques = [[0, 40], [50, 40], [100, 40]]

for b in briques:
    if dedans(x, y, b[0], b[1], 50, 20):
        briques.remove(b)
        vy = -vy
        break`,
  etapes: [
    { texte: 'Ton dernier défi : un casse-briques complet. Tu connais déjà tout : la balle, la raquette, les listes et les collisions !',
      scene: { t: { type: 'toile', x: 400, y: 220, formes: scene([], 200, 200) } } },
    { ligne: 1, texte: 'Le mur est une <b>liste de briques</b>. Chaque brique est le coin <code>[x, y]</code> d’un rectangle.', scene: {} },
    { ligne: 3, texte: 'À chaque image, on compare la balle avec <b>toutes</b> les briques qui restent.', scene: { t: { formes: scene([], 230, 90) } } },
    { ligne: 5, texte: 'Touchée ! <code>briques.remove(b)</code> enlève cette brique de la liste. À la prochaine image, elle ne sera plus dessinée.',
      scene: { t: { formes: scene([12], 230, 75) } } },
    { ligne: 6, texte: 'La balle rebondit.', scene: { t: { formes: scene([12], 250, 130) } } },
    { ligne: 7, texte: '<code>break</code> sort de la boucle <code>for</code> tout de suite. C’est important : il ne faut pas continuer à visiter une liste qu’on vient de modifier.', scene: {} },
    { texte: 'Quand la liste est vide, <code>len(briques)</code> vaut 0 : c’est gagné ! Trois missions, et ce jeu est à toi.',
      scene: { t: { formes: scene(Array.from({ length: 16 }, (_, i) => i), 250, 130) } } },
  ],
  missions: [
    { titre: 'Construire le mur', ecran: true,
      consigne: 'Remplis la liste <code>briques</code> avec deux boucles : <code>nb_lignes</code> lignes de <b>8 briques</b>. La brique (colonne, ligne) a son coin en (colonne × 50, 40 + ligne × 20). Dessine ensuite chaque brique : un rectangle de <b>48 sur 18</b>, dans la couleur de ton choix.',
      depart: 'from pixel import *\n\nnb_lignes = 4\nbriques = []\n',
      controle: `
r = essai(images=2)
b = r.variables.get("briques")
exige(isinstance(b, list) and b, "La liste briques est vide. Ajoute des briques avec append.")
exige(len(b) == 32, f"4 lignes de 8 briques, ça fait 32 briques. La liste en contient {len(b)}.")
exige(sorted(list(x) for x in b) == sorted([c * 50, 40 + l * 20] for l in range(4) for c in range(8)), "Les briques ne sont pas toutes à la bonne place. La première est en [0, 40], la suivante en [50, 40].")
exige(r.formes, "Le mur est prêt dans la liste. Il reste à le dessiner !")
exige(all(r.couleur(x + 24, y + 9) != "white" for x, y in b), "Il manque des briques à l'écran.")
exige(r.couleur(49, 45) != r.couleur(24, 49) and r.couleur(200, 200) != r.couleur(24, 49), "Chaque brique doit mesurer 48 sur 18, pour qu'on voie un petit espace entre elles.")
exige(compte("For") >= 2, "Utilise des boucles pour construire le mur.")`,
      indices: ['Une boucle pour les lignes, et dedans une boucle pour les 8 colonnes.', '<code>briques.append([colonne * 50, 40 + ligne * 20])</code>', 'Pour dessiner : <code>for b in briques:</code>, puis un rectangle en <code>b[0], b[1]</code>.'],
      solution: 'from pixel import *\n\nnb_lignes = 4\n' + construire + '\nfor b in briques:\n    rectangle(b[0], b[1], 48, 18, "orange")' },
    { titre: 'Casser les briques', ecran: true,
      consigne: 'Ajoute la balle (qui part de (200, 200) vers le haut) et la raquette de ta mission « Balle et raquette ». Quand la balle touche une brique, la brique <b>disparaît</b>, la balle <b>rebondit</b> et <code>score</code> gagne 1.',
      depart: 'from pixel import *\n\nnb_lignes = 4\nbriques = []\n\n' + debut,
      controle: PILOTES + `
r = essai(images=900, appuis=suivre)
im = film(r, 100)
exige(rond(im[0]) and raquette(im[0]), "Il faut une balle (cercle) et une raquette (rectangle à y = 270).")
def nb(i):
    return len([a for a in i if a["t"] == "rect" and a["y"] < 200])
exige(nb(im[0]) == 32, f"Au début, je devrais voir 32 briques, mais j'en vois {nb(im[0])}.")
s, b = r.variables.get("score"), r.variables.get("briques")
exige(len(b) < 32, "J'ai joué longtemps, mais aucune brique n'a disparu.")
exige(s == 32 - len(b), f"{32 - len(b)} briques ont disparu, mais le score vaut {s}.")
exige(s >= 3, "La balle casse trop peu de briques. Rebondit-elle bien sur la raquette et sur les murs ?")
exige(nb(im[-1]) <= len(b) + 1, "Les briques cassées sont encore dessinées. Dessine la liste à chaque image.")
exige(all(nb(x) - nb(y) <= 1 for x, y in zip(im, im[1:])), "Plusieurs briques disparaissent d'un coup : ajoute break après avoir cassé une brique.")
n = [nb(i) for i in im]
k = next(j for j in range(1, len(n)) if n[j] < n[j - 1])
exige(rond(im[min(k + 6, len(im) - 1)])["y"] > rond(im[k - 1])["y"] - 5, "Après avoir cassé une brique, la balle doit rebondir.")`,
      indices: ['Reprends tes deux programmes : le mur, puis la balle et la raquette. Dessine tout dans la même boucle.', 'La balle est dans la brique si <code>x</code> est entre <code>b[0]</code> et <code>b[0] + 50</code>, et <code>y</code> entre <code>b[1]</code> et <code>b[1] + 20</code>.', 'Alors : <code>briques.remove(b)</code>, <code>vy = -vy</code>, le score, puis <code>break</code>.'],
      solution: 'from pixel import *\n\nnb_lignes = 4\n' + construire + '\n' + debut + jeu('    if y > 300:\n        print("Perdu")\n        break') },
    { titre: 'Le jeu complet', ecran: true,
      consigne: 'Le joueur a <b>3 vies</b> dans la variable <code>vies</code>. Quand la balle dépasse <code>y = 300</code>, il en perd une et la balle repart de (200, 200) <b>vers le haut</b>. À 0 vie : <samp>Perdu</samp>. Quand il n’y a <b>plus de briques</b> : <samp>Gagné</samp>. Puis joue, et change ton jeu comme tu veux !',
      depart: 'from pixel import *\n\nnb_lignes = 4\nbriques = []\n\n' + debut + 'vies = 3\n',
      controle: PILOTES + `
import re
exige(re.search(r"^nb_lignes *= *\\d+", code, re.M), "Garde la ligne nb_lignes = 4 : elle me sert à tester ton jeu.")
r = essai(images=1500, appuis=[["gauche"]] * 1500)
film(r, 20)
exige(r.montre("perdu"), "La raquette est restée dans le coin et la balle est tombée 3 fois : il faut afficher Perdu.")
exige(r.variables.get("vies") == 0, f"À la fin, vies devrait valoir 0, pas {r.variables.get('vies')}.")
exige(not r.montre("gagné"), "Il reste des briques : il ne faut pas afficher Gagné.")
exige(len(r.images) < 1499, "Après Perdu, la partie doit s'arrêter.")
hauts = [i for i, (a, b) in enumerate(zip(r.images, r.images[1:])) if rond(a) and rond(b) and rond(a)["y"] - rond(b)["y"] > 50]
exige(len(hauts) >= 2, "Quand la balle tombe, elle doit repartir de (200, 200).")
exige(all(rond(r.images[i + 4])["y"] < rond(r.images[i + 1])["y"] for i in hauts if i + 4 < len(r.images)), "La balle repart vers le bas : le joueur n'a pas le temps de réagir ! Remets aussi vy à -5.")
r = essai(images=600, appuis=suivre)
exige(r.variables.get("vies") == 3 and not r.montre("perdu"), "J'ai rattrapé toutes les balles, mais j'ai perdu des vies.")
exige(r.variables.get("score", 0) >= 1, "La balle ne casse plus de briques.")
r = essai(images=300, appuis=suivre, programme=re.sub(r"^nb_lignes *= *\\d+", "nb_lignes = 0", code, flags=re.M))
exige(r.montre("gagné") and not r.montre("perdu"), "Quand il n'y a plus de briques, il faut afficher Gagné, et seulement ça.")
exige(len(r.images) < 299, "Après Gagné, la partie doit s'arrêter.")`,
      indices: ['La boucle peut avoir deux conditions : <code>while vies > 0 and len(briques) > 0:</code>', 'Quand la balle tombe : enlève une vie, puis remets <code>x</code> et <code>y</code> à 200, et <code>vy</code> à -5.', 'Après la boucle, regarde s’il reste des vies pour choisir entre Gagné et Perdu.'],
      solution: 'from pixel import *\n\nnb_lignes = 4\n' + construire + '\n' + debut + 'vies = 3\n' + jeu('    if y > 300:\n        vies = vies - 1\n        x = 200\n        y = 200\n        vy = -5\n', 'while vies > 0 and len(briques) > 0:') + '\nif vies > 0:\n    print("Gagné ! Score :", score)\nelse:\n    print("Perdu ! Score :", score)' },
  ],
}
