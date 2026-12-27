const etiquette = (nom, x, y, dx, dy) => ({ type: 'etiquette', nom, x, y, dx, dy })
export default {
  id: 'memoire',
  titre: 'La mémoire de l’ordinateur',
  resume: 'Où vont les variables ?',
  code: `a = ["épée"]
b = a
b.append("arc")
print(a)
c = a.copy()
c.append("clé")
print(a)`,
  etapes: [
    { texte: 'Quand un programme tourne, tout ce qu’il retient est posé dans la <b>mémoire vive</b>. Elle est très rapide. Regardons dedans !',
      scene: { pixel: { type: 'robot', x: 400, y: 250 } } },
    { ligne: 1, texte: 'Python pose la liste dans la mémoire. Le nom <code>a</code> est une étiquette qui <b>montre</b> cette liste.',
      scene: { pixel: null, l: { type: 'liste', x: 400, y: 120, valeurs: ['épée'] }, a: etiquette('a', 140, 90, 250, 20) } },
    { ligne: 2, texte: 'Surprise : <code>b = a</code> ne crée <b>pas</b> une deuxième liste. Python ajoute juste une étiquette sur la même !',
      scene: { b: etiquette('b', 140, 210, 250, -70) } },
    { ligne: 3, texte: 'On ajoute « arc » en passant par <code>b</code>…', scene: { l: { valeurs: ['épée', 'arc'] } } },
    { ligne: 4, texte: '… et <code>a</code> a changé aussi : il affiche épée et arc. C’est normal, il n’y a qu’une seule liste.', scene: {} },
    { ligne: 5, texte: 'Pour avoir une vraie deuxième liste, on demande une <b>copie</b> avec <code>.copy()</code>.',
      scene: { l2: { type: 'liste', x: 400, y: 340, valeurs: ['épée', 'arc'] }, c: etiquette('c', 140, 340, 250, 0) } },
    { ligne: 6, texte: 'Maintenant, « clé » va seulement dans la copie. La première liste ne bouge pas.',
      scene: { l2: { valeurs: ['épée', 'arc', 'clé'] } } },
    { texte: 'Dernier secret : quand le programme s’arrête, sa mémoire est <b>effacée</b>. Bientôt, tu verras comment garder des choses pour toujours.',
      scene: { l: null, l2: null, a: null, b: null, c: null, pixel: { type: 'robot', x: 400, y: 250 } } },
  ],
  missions: [
    { titre: 'La copie ratée',
      consigne: 'Ce programme veut garder <code>sac</code> intact et ajouter la potion seulement dans <code>copie</code>. Lance-le : ça ne marche pas ! Répare-le.',
      depart: 'sac = ["épée", "arc"]\ncopie = sac\ncopie.append("potion")\nprint("Sac :", sac)\nprint("Copie :", copie)\n',
      controle: `
r = essai()
exige(r.variables.get("sac") == ["épée", "arc"], "Le sac contient encore la potion. sac et copie montrent la même liste !")
exige(r.variables.get("copie") == ["épée", "arc", "potion"], "La copie doit contenir l'épée, l'arc et la potion.")
exige(code.count("épée") == 1, "Ça marche, mais ne réécris pas la liste à la main : demande une copie à Python.")`,
      indices: ['Le problème est à la ligne 2.', 'Regarde la ligne 5 de l’animation : <code>.copy()</code>'],
      solution: 'sac = ["épée", "arc"]\ncopie = sac.copy()\ncopie.append("potion")\nprint("Sac :", sac)\nprint("Copie :", copie)' },
    { titre: 'Énigme : l’échange',
      consigne: 'Le héros tient une épée à gauche et un bouclier à droite. <b>Échange</b> le contenu des deux variables, sans réécrire les mots « épée » et « bouclier ». Affiche ensuite <code>gauche</code>, puis <code>droite</code>.',
      depart: 'gauche = "épée"\ndroite = "bouclier"\n',
      controle: `
r = essai()
g, d = r.variables.get("gauche"), r.variables.get("droite")
exige(not (g == d), "Les deux mains tiennent la même chose : un objet a été perdu en route. Où pourrais-tu le poser un instant ?")
exige(g == "bouclier" and d == "épée", "À la fin, gauche doit contenir le bouclier et droite l'épée.")
exige(code.count("épée") == 1 and code.count("bouclier") == 1, "N'écris pas les mots une deuxième fois : fais passer les valeurs d'une variable à l'autre.")
exige(len(r.lignes) >= 2 and "bouclier" in r.lignes[-2] and "épée" in r.lignes[-1], "L'échange est réussi ! Affiche gauche, puis droite.")`,
      indices: ['Si tu écris <code>gauche = droite</code>, l’épée disparaît. Il faut la mettre de côté avant.', 'Utilise une troisième variable, comme une table où poser un objet : <code>table = gauche</code>'],
      solution: 'gauche = "épée"\ndroite = "bouclier"\ntable = gauche\ngauche = droite\ndroite = table\nprint(gauche)\nprint(droite)' },
    { titre: 'Le robot tête en l’air',
      consigne: 'Ce robot n’a que 3 places en mémoire. Demande <b>5 mots</b> et range-les dans la liste <code>memoire</code>. Dès qu’elle dépasse 3 mots, oublie le plus ancien avec <code>memoire.pop(0)</code>. Affiche la liste à la fin.',
      depart: 'memoire = []\n',
      controle: `
exige(compte("input") >= 1, "Demande les mots avec input.")
for mots in [["chat", "lune", "robot", "vélo", "neige"], ["a", "b", "c", "d", "e"]]:
    r = essai(mots)
    m = r.variables.get("memoire")
    exige(isinstance(m, list), "La variable memoire doit être une liste.")
    exige(len(m) <= 3, f"La mémoire contient {len(m)} mots, mais il n'y a que 3 places.")
    exige(m == mots[-3:], f"Après les mots {', '.join(mots)}, il doit rester les 3 derniers, dans l'ordre.")
    exige(r.lignes and all(x in r.lignes[-1] for x in m), "Affiche la liste memoire à la fin.")`,
      indices: ['Fais une boucle de 5 tours. À chaque tour, demande un mot et ajoute-le avec <code>append</code>.', '<code>len(memoire)</code> donne le nombre de mots. Que faire s’il est plus grand que 3 ?'],
      solution: 'memoire = []\nfor tour in range(5):\n    memoire.append(input("Un mot ? "))\n    if len(memoire) > 3:\n        memoire.pop(0)\nprint(memoire)' },
  ],
}
