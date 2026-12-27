export default {
  id: 'calculs',
  titre: 'La super calculatrice',
  resume: 'Les nombres et les opérations',
  code: `pommes = 3 + 2
total = pommes * 2
print(total)`,
  etapes: [
    { texte: 'Python calcule très vite. <code>+</code> ajoute, <code>-</code> enlève, <code>*</code> multiplie et <code>/</code> divise.',
      scene: { a: { type: 'jeton', x: 160, y: 120, texte: '+', genre: 'signe' }, b: { type: 'jeton', x: 320, y: 120, texte: '-', genre: 'signe' }, c: { type: 'jeton', x: 480, y: 120, texte: '*', genre: 'signe' }, d: { type: 'jeton', x: 640, y: 120, texte: '/', genre: 'signe' }, pixel: { type: 'robot', x: 400, y: 290 } } },
    { ligne: 1, texte: 'Pixel regarde d’abord ce qui est <b>à droite</b> du signe =. Il y a un calcul à faire : 3 + 2.',
      scene: { b: null, c: null, d: null, pixel: null, a: { x: 230, y: 90 }, n3: { type: 'jeton', x: 140, y: 90, texte: '3', genre: 'nombre' }, n2: { type: 'jeton', x: 320, y: 90, texte: '2', genre: 'nombre' }, boite: { type: 'boite', x: 230, y: 290, nom: 'pommes', valeur: '' } } },
    { ligne: 1, texte: '3 + 2, ça fait 5.',
      scene: { a: null, n3: null, n2: null, r: { type: 'jeton', x: 230, y: 90, texte: '5', genre: 'nombre' } } },
    { ligne: 1, texte: 'Le résultat est rangé dans la boîte <code>pommes</code>.',
      scene: { r: { y: 272, petit: true } } },
    { ligne: 2, texte: 'On peut calculer avec une variable. Pixel ouvre la boîte <code>pommes</code>, y lit 5, et fait 5 * 2.',
      scene: { boite2: { type: 'boite', x: 480, y: 290, nom: 'total', valeur: '' }, k: { type: 'jeton', x: 390, y: 90, texte: '5', genre: 'nombre' }, m: { type: 'jeton', x: 480, y: 90, texte: '*', genre: 'signe' }, l: { type: 'jeton', x: 570, y: 90, texte: '2', genre: 'nombre' } } },
    { ligne: 2, texte: 'Le résultat, 10, va dans la boîte <code>total</code>.',
      scene: { k: null, m: null, l: null, t: { type: 'jeton', x: 480, y: 272, texte: '10', genre: 'nombre', petit: true } } },
    { ligne: 3, texte: 'Et on affiche. Attention : <code>5</code> est un nombre, mais <code>"5"</code> avec des guillemets est un texte !',
      scene: { ecran: { type: 'ecran', x: 680, y: 130, lignes: ['10'], mini: true } } },
  ],
  missions: [
    { titre: 'Calcul géant',
      consigne: 'Combien de minutes y a-t-il dans une journée ? Une journée a <b>24</b> heures, et chaque heure a <b>60</b> minutes. Laisse Python calculer !',
      depart: 'print(24)\n',
      controle: `
r = essai()
exige(1440 in r.nombres(), "Ce n'est pas encore le bon nombre. Il faut multiplier 24 par 60.")
exige("1440" not in code, "Le nombre est bon, mais laisse Python faire le calcul : 24 * 60")`,
      indices: ['Multiplier s’écrit avec une étoile : <code>*</code>', 'Tu peux mettre le calcul directement dans <code>print(...)</code>.'],
      solution: 'print(24 * 60)' },
    { titre: 'La monnaie',
      consigne: 'Tu as <b>10</b> euros. Tu achètes <b>3</b> bandes dessinées d’occasion à <b>2</b> euros chacune. Calcule ce qu’il te reste dans la variable <code>reste</code>, puis affiche-la.',
      depart: 'argent = 10\nprix = 2\nnombre = 3\n\nreste = 0\n',
      controle: `
r = essai()
exige(r.variables.get("reste") == 4, "La variable reste ne contient pas le bon résultat. Enlève le prix des 3 BD à ton argent.")
exige(4 in r.nombres(), "Le calcul est bon ! Il reste à afficher la variable reste.")
exige(code.count("prix") >= 2, "Utilise les variables argent, prix et nombre dans ton calcul.")`,
      indices: ['Les trois BD coûtent <code>prix * nombre</code>.', '<code>reste = argent - ...</code>'],
      solution: 'argent = 10\nprix = 2\nnombre = 3\n\nreste = argent - prix * nombre\nprint(reste)' },
    { titre: 'Le mystère du 55',
      consigne: 'Ce programme devrait afficher <samp>10</samp>, mais il affiche 55 ! Lance-le, puis répare-le.',
      depart: 'a = "5"\nb = "5"\nprint(a + b)\n',
      controle: `
r = essai()
exige(r.nombres() == [10], "L'écran doit montrer 10. Est-ce que a et b sont des nombres ou des textes ?")
exige(compte("BinOp") > 0, "Garde l'addition a + b dans ton programme.")`,
      indices: ['Avec des guillemets, "5" est un texte. Ajouter deux textes, c’est les coller.', 'Enlève les guillemets autour des 5.'],
      solution: 'a = 5\nb = 5\nprint(a + b)' },
  ],
}
