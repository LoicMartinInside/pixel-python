export default {
  id: 'variables',
  titre: 'Des boîtes pour se souvenir',
  resume: 'Les variables',
  code: `score = 5
print(score)
score = 8
print(score)`,
  etapes: [
    { texte: 'Dans un jeu, il faut se souvenir du score. Pour ça, Python utilise des <b>variables</b> : des boîtes avec une étiquette.',
      scene: { pixel: { type: 'robot', x: 130, y: 260 }, ecran: { type: 'ecran', x: 620, y: 200, lignes: [] } } },
    { ligne: 1, texte: 'Pixel prend une boîte et colle l’étiquette <code>score</code> dessus.',
      scene: { pixel: { bras: true }, boite: { type: 'boite', x: 350, y: 280, nom: 'score', valeur: '' }, v: { type: 'jeton', x: 350, y: 90, texte: '5', genre: 'nombre' } } },
    { ligne: 1, texte: 'Le signe <code>=</code> veut dire « range dans la boîte ». Le 5 est rangé dans <code>score</code>.',
      scene: { pixel: { bras: false }, v: { y: 262, petit: true } } },
    { ligne: 2, texte: '<code>print(score)</code>, sans guillemets : Pixel regarde <b>dans la boîte</b> et affiche ce qu’il y trouve.',
      scene: { copie: { type: 'jeton', x: 620, y: 170, texte: '5', genre: 'nombre' } } },
    { ligne: 2, texte: 'L’écran affiche 5. La boîte, elle, contient toujours son 5.',
      scene: { copie: null, ecran: { lignes: ['5'] } } },
    { ligne: 3, texte: 'Tu gagnes des points ! On range 8 dans la même boîte.',
      scene: { pixel: { bras: true }, v2: { type: 'jeton', x: 350, y: 90, texte: '8', genre: 'nombre' } } },
    { ligne: 3, texte: 'Une boîte ne garde qu’une seule chose : le 8 prend la place du 5.',
      scene: { pixel: { bras: false }, v: { x: 470, y: 400, efface: true }, v2: { y: 262, petit: true } } },
    { ligne: 4, texte: 'Maintenant, <code>print(score)</code> affiche 8.',
      scene: { v: null, pixel: { joie: true }, ecran: { lignes: ['5', '8'] } } },
  ],
  missions: [
    { titre: 'Range ton animal',
      consigne: 'Crée une variable <code>animal</code> qui contient le nom de ton animal préféré, puis affiche-la.',
      depart: '# Range un texte dans la variable animal\n\n# Affiche la variable\n',
      controle: `
r = essai()
exige("animal" in r.variables, "Je ne trouve pas de variable qui s'appelle « animal ».")
exige(isinstance(r.variables["animal"], str) and r.variables["animal"].strip(), "La variable animal doit contenir un texte, entre guillemets.")
exige(r.texte.strip(), "La variable est bien rangée. Il reste à l'afficher avec print.")
exige(r.contient(r.variables["animal"]), "Affiche le contenu de la boîte : print(animal), sans guillemets.")`,
      indices: ['Pour ranger : <code>nom_de_la_boite = "quelque chose"</code>', 'Pour afficher une variable, ne mets pas de guillemets : <code>print(animal)</code>'],
      solution: 'animal = "chat"\nprint(animal)' },
    { titre: 'Aïe, un piège !',
      consigne: 'Le héros a 3 vies. Affiche ses vies, puis il tombe dans un piège : range <b>2</b> dans la variable <code>vies</code> et affiche-la encore.',
      depart: 'vies = 3\nprint(vies)\n\n# Le héros tombe dans un piège !\n',
      controle: `
r = essai()
exige(r.variables.get("vies") == 2, "À la fin du programme, la variable vies doit contenir 2.")
exige(r.nombres() == [3, 2], "L'écran doit montrer 3, puis 2.")`,
      indices: ['On change une variable comme on la crée : <code>vies = ...</code>', 'Il faut un deuxième <code>print(vies)</code> après le changement.'],
      solution: 'vies = 3\nprint(vies)\nvies = 2\nprint(vies)' },
    { titre: 'La phrase magique',
      consigne: 'Avec une virgule, <code>print</code> affiche plusieurs choses à la suite. Range ton âge dans <code>age</code> et affiche une phrase comme : <samp>J\'ai 10 ans</samp>',
      depart: 'age = 0\nprint("J\'ai", age)\n',
      controle: `
r = essai()
a = r.variables.get("age")
exige(isinstance(a, (int, float)), "La variable age doit contenir un nombre, sans guillemets.")
exige(a > 0, "Change le 0 pour mettre ton vrai âge.")
exige(r.contient(f"j'ai {a} ans"), f"L'écran doit montrer : J'ai {a} ans")
exige("age" in code.split("print", 1)[1], "Utilise la variable age dans ton print.")`,
      indices: ['Change d’abord la valeur de <code>age</code>.', 'Tu peux ajouter un troisième morceau après une autre virgule : <code>print("J\'ai", age, "...")</code>'],
      solution: 'age = 10\nprint("J\'ai", age, "ans")' },
  ],
}
