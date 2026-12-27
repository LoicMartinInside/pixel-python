const enListe = (nom, lignes) => `${nom} = [\n${lignes.map((l) => `    "${l}",`).join('\n')}\n]\n`
const peindre = (lignes, palette, n = Infinity) => lignes.flatMap((l, y) => [...l].map((c, x) => ['r', x * 40, y * 40, 40, 40, palette[c]])).slice(0, n)

const COEUR = ['01010', '11111', '11111', '01110', '00100']
const CHAMPIGNON = ['0001111000', '0112112110', '1112112111', '1111111111', '0033333300', '0034334300', '0033333300']
const POISSON = ['0000000000', '1000111000', '1101111100', '0111112110', '1101111100', '1000111000', '0000000000']

// Énigme : les chiffres pairs dessinent la forme, les impairs sont du brouillage.
const cacher = (forme) => forme.map((l, y) => [...l].map((c, x) => ((x * 7 + y * 3 + x * y) % 5) * 2 + (c === '#' ? 0 : 1)).join('')).join('\n') + '\n'
const SECRET = cacher(['.##....##.', '####..####', '##########', '.########.', '..######..', '...####...', '....##....'])
const AUTRE = cacher(['#.#.#.#.#.', '..........', '##########', '#........#', '#..####..#', '#........#', '##########'])

const outils = `
def case(r, c, l):
    vues = {r.couleur(c * 40 + dx, l * 40 + dy) for dx in (3, 20, 36) for dy in (3, 20, 36)}
    exige(len(vues) == 1, f"La case ligne {l}, colonne {c} n'est pas remplie d'une seule couleur. Chaque case mesure 40 sur 40.")
    return vues.pop()
`
export default {
  id: 'pixelart',
  titre: 'Pixel art',
  resume: 'Une image, c’est des nombres',
  code: `from pixel import *

palette = ["white", "red"]
image = ["01010",
         "11111",
         "11111",
         "01110",
         "00100"]
for y in range(5):
    for x in range(5):
        n = int(image[y][x])
        rectangle(x * 40, y * 40,
                  40, 40, palette[n])`,
  etapes: [
    { texte: 'Regarde une photo de très, très près : ce sont des petits carrés de couleur, les <b>pixels</b>. Pour l’ordinateur, une image est donc une grille… de nombres !',
      scene: { t: { type: 'toile', x: 400, y: 220, formes: peindre(COEUR, ['#fff', '#ff5d4d']) } } },
    { ligne: 3, texte: 'La <b>palette</b> donne un numéro à chaque couleur : 0 pour blanc, 1 pour rouge.',
      scene: { t: null, p: { type: 'liste', x: 300, y: 80, valeurs: ['white', 'red'] } } },
    { ligne: 4, texte: 'L’image est une liste de textes, une ligne de pixels à la fois. Voici la première.',
      scene: { l: { type: 'lettres', x: 400, y: 240, texte: '01010', numeros: true } } },
    { ligne: 11, texte: '<code>image[y][x]</code> : la ligne <code>y</code>, puis la colonne <code>x</code>. Ligne 0, colonne 1, on lit "1", et <code>int</code> en fait un nombre.',
      scene: { l: { actif: 1 } } },
    { ligne: 13, texte: '<code>palette[1]</code> est rouge : on peint un carré rouge. Il commence à <code>x * 40</code>, car chaque pixel mesure 40.',
      scene: { l: null, p: { x: 40 }, t: { type: 'toile', x: 530, y: 250, formes: peindre(COEUR, ['#fff', '#ff5d4d'], 2) } } },
    { ligne: 10, texte: 'La petite boucle finit la ligne, la grande passe à la suivante.',
      scene: { t: { formes: peindre(COEUR, ['#fff', '#ff5d4d'], 12) } } },
    { ligne: 9, texte: 'Et voilà un cœur ! Pour changer le dessin, il suffit de changer les nombres.',
      scene: { t: { formes: peindre(COEUR, ['#fff', '#ff5d4d']) } } },
  ],
  missions: [
    { titre: 'Le champignon', ecran: true,
      consigne: 'Dessine cette image de <b>10 colonnes</b> et <b>7 lignes</b>. Chaque pixel est un carré de 40 sur 40, et son chiffre est un numéro de la <code>palette</code>.',
      depart: 'from pixel import *\n\npalette = ["skyblue", "red", "gold", "wheat", "black"]\n' + enListe('image', CHAMPIGNON) + '\n',
      controle: outils + `
r = essai()
p, im = r.variables.get("palette"), r.variables.get("image")
exige(isinstance(p, list) and isinstance(im, list) and len(im) == 7 and all(len(l) == 10 for l in im), "Garde la palette, et une image de 7 lignes sur 10 colonnes.")
exige(r.formes, "L'écran est vide. Utilise rectangle.")
exige(compte("For", "While") >= 2, "70 carrés à la main, c'est long ! Utilise une boucle dans une boucle.")
for l in range(7):
    for c in range(10):
        but = p[int(im[l][c])].lower()
        exige(case(r, c, l) == but, f"Ligne {l}, colonne {c}, le chiffre est {im[l][c]} : je devrais voir « {but} », mais je vois « {case(r, c, l)} ».")`,
      indices: ['La grande boucle visite les 7 lignes, la petite les 10 colonnes.', 'Le chiffre est un texte : <code>n = int(image[y][x])</code>', 'La couleur est <code>palette[n]</code>.'],
      solution: 'from pixel import *\n\npalette = ["skyblue", "red", "gold", "wheat", "black"]\n' + enListe('image', CHAMPIGNON) + '\nfor y in range(7):\n    for x in range(10):\n        n = int(image[y][x])\n        rectangle(x * 40, y * 40, 40, 40, palette[n])' },
    { titre: 'Le poisson dans le miroir', ecran: true,
      consigne: 'Ce programme dessine un poisson qui nage vers la <b>droite</b>. Fais-le nager vers la <b>gauche</b>, comme dans un miroir, <b>sans réécrire</b> l’image.',
      depart: 'from pixel import *\n\npalette = ["lightblue", "orange", "black"]\n' + enListe('image', POISSON) + '\nfor y in range(7):\n    for x in range(10):\n        n = int(image[y][x])\n        rectangle(x * 40, y * 40, 40, 40, palette[n])\n',
      controle: outils + `
im = ${JSON.stringify(POISSON)}
exige(all('"' + l + '"' in code for l in im), "Ne change pas les chiffres de l'image : c'est ton programme qui doit la retourner.")
r = essai()
p = r.variables.get("palette")
exige(isinstance(p, list) and len(p) >= 3 and len(set(p)) == len(p), "Garde trois couleurs différentes dans la palette.")
exige(r.formes, "L'écran est vide. Utilise rectangle.")
vue = [[case(r, c, l) for c in range(10)] for l in range(7)]
def dessin(f):
    return [[p[int(f(l, c))].lower() for c in range(10)] for l in range(7)]
exige(vue != dessin(lambda l, c: im[l][c]), "Le poisson nage encore vers la droite.")
exige(vue == dessin(lambda l, c: im[l][9 - c]), "Ce n'est pas tout à fait le reflet du poisson. La colonne 0 doit montrer le pixel numéro 9, la colonne 1 le numéro 8…")`,
      indices: ['Dans un miroir, la colonne de gauche montre le pixel de droite.', 'Colonne 0 : pixel 9. Colonne 1 : pixel 8. Colonne 2 : pixel 7. Quel calcul donne ce numéro ?', 'C’est <code>9 - x</code>.'],
      solution: 'from pixel import *\n\npalette = ["lightblue", "orange", "black"]\n' + enListe('image', POISSON) + '\nfor y in range(7):\n    for x in range(10):\n        n = int(image[y][9 - x])\n        rectangle(x * 40, y * 40, 40, 40, palette[n])' },
    { titre: 'Énigme : l’image cachée', ecran: true, fichiers: { 'image.txt': SECRET },
      consigne: 'Le fichier <code>image.txt</code> contient 7 lignes de 10 chiffres. On dirait du bazar, mais une image s’y cache :<br><i>« Ne peins que ceux qu’on peut partager en deux. »</i><br>Laisse les autres cases vides, et découvre l’image !',
      depart: 'from pixel import *\n\n',
      controle: outils + `
for t in [${JSON.stringify(SECRET)}, ${JSON.stringify(AUTRE)}]:
    r = essai(fichiers={"image.txt": t})
    exige(r.fichiers.get("image.txt") == t, "Le fichier a été modifié ! Ouvre-le seulement pour lire.")
    exige(r.formes, "L'écran est vide. Lis le fichier, puis utilise rectangle.")
    lignes = t.split()
    pleines = {case(r, c, l) for l in range(7) for c in range(10) if int(lignes[l][c]) % 2 == 0}
    vides = {case(r, c, l) for l in range(7) for c in range(10) if int(lignes[l][c]) % 2}
    exige(not pleines & vides, "Des cases à peindre et des cases vides ont la même couleur. Quels chiffres peut-on partager en deux, sans reste ?")
    exige(len(vides) == 1, "Les autres cases doivent rester vides.")`,
      indices: ['On peut partager en deux les nombres <b>pairs</b> : 0, 2, 4, 6, 8.', 'Lis le fichier ligne par ligne, avec un compteur <code>y</code> qui augmente de 1 à chaque ligne.', 'Dans la boucle des colonnes : <code>if int(ligne[x]) % 2 == 0:</code>, on peint un carré.'],
      solution: 'from pixel import *\n\ny = 0\nwith open("image.txt") as f:\n    for ligne in f:\n        for x in range(10):\n            if int(ligne[x]) % 2 == 0:\n                rectangle(x * 40, y * 40, 40, 40, "red")\n        y = y + 1' },
  ],
}
