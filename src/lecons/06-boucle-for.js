const pas = (n) => ({ x: 130 + n * 180 })
export default {
  id: 'boucle-for',
  titre: 'Répéter sans se fatiguer',
  resume: 'La boucle for',
  code: `for tour in range(3):
    print("Saut", tour)
print("Fini")`,
  etapes: [
    { texte: 'Écrire trois fois la même chose, c’est long. Et mille fois ? Une <b>boucle</b> répète à ta place.',
      scene: { sol: { type: 'plots', x: 400, y: 385, n: 4 }, pixel: { type: 'robot', y: 315, ...pas(0), mini: true } } },
    { ligne: 1, texte: '<code>range(3)</code> veut dire « 3 tours ». Python compte à partir de <b>zéro</b> : 0, 1, 2.',
      scene: { boite: { type: 'boite', x: 130, y: 110, nom: 'tour', valeur: '', mini: true }, n0: { type: 'jeton', x: 330, y: 80, texte: '0', genre: 'nombre' }, n1: { type: 'jeton', x: 410, y: 80, texte: '1', genre: 'nombre' }, n2: { type: 'jeton', x: 490, y: 80, texte: '2', genre: 'nombre' } } },
    { ligne: 1, texte: 'Premier tour : le 0 va dans la boîte <code>tour</code>.', scene: { n0: { x: 130, y: 98, petit: true } } },
    { ligne: 2, texte: 'Pixel fait la ligne décalée : il affiche « Saut 0 ».', scene: { pixel: pas(1), ecran: { type: 'ecran', x: 680, y: 115, lignes: ['Saut 0'], mini: true } } },
    { ligne: 1, texte: 'Il remonte en haut de la boucle. Deuxième tour : <code>tour</code> vaut 1.', scene: { n0: null, n1: { x: 130, y: 98, petit: true } } },
    { ligne: 2, texte: 'Encore la ligne décalée !', scene: { pixel: pas(2), ecran: { lignes: ['Saut 0', 'Saut 1'] } } },
    { ligne: 1, texte: 'Troisième et dernier tour : <code>tour</code> vaut 2.', scene: { n1: null, n2: { x: 130, y: 98, petit: true } } },
    { ligne: 2, texte: 'Et hop.', scene: { pixel: pas(3), ecran: { lignes: ['Saut 0', 'Saut 1', 'Saut 2'] } } },
    { ligne: 3, texte: 'Plus de tours : Pixel sort de la boucle. Cette ligne n’est pas décalée, donc elle n’est faite qu’une seule fois.',
      scene: { pixel: { joie: true }, ecran: { lignes: ['Saut 0', 'Saut 1', 'Saut 2', 'Fini'] } } },
  ],
  missions: [
    { titre: 'Hourra !',
      consigne: 'Affiche <samp>Hourra</samp> <b>5 fois</b>, en écrivant un seul <code>print</code>.',
      depart: 'for tour in range(2):\n    print("Hourra")\n',
      controle: `
r = essai()
n = simple(r.texte).count("hourra")
exige(n == 5, f"Je compte {n} fois « Hourra ». Il en faut 5.")
exige(compte("For") >= 1 and compte("print") == 1, "Utilise une boucle for et un seul print.")`,
      indices: ['Le nombre entre les parenthèses de <code>range</code> est le nombre de tours.'],
      solution: 'for tour in range(5):\n    print("Hourra")' },
    { titre: 'Compter comme un humain',
      consigne: 'Affiche les nombres de <b>1 à 10</b> avec une boucle. Attention : Python commence à 0 !',
      depart: 'for n in range(10):\n    print(n)\n',
      controle: `
r = essai()
exige(compte("For") >= 1, "Utilise une boucle for.")
exige(r.nombres() == list(range(1, 11)), "Il faut afficher 1, 2, 3... jusqu'à 10. Regarde bien le premier et le dernier nombre.")`,
      indices: ['Et si tu affichais <code>n + 1</code> ?', 'Autre idée : <code>range(1, 11)</code> commence à 1 et s’arrête juste avant 11.'],
      solution: 'for n in range(10):\n    print(n + 1)' },
    { titre: 'La table de 7',
      consigne: 'Affiche la table de multiplication de 7, de 7 × 1 jusqu’à 7 × 10. Les résultats vont de <samp>7</samp> à <samp>70</samp>.',
      depart: 'for n in range(1, 11):\n',
      controle: `
r = essai()
exige(compte("For") >= 1, "Utilise une boucle for.")
fins = [int(l.split()[-1]) if l.split()[-1].isdigit() else None for l in r.lignes]
exige(len(fins) == 10, f"Il faut 10 lignes à l'écran. J'en compte {len(fins)}.")
exige(fins == [7 * i for i in range(1, 11)], "Chaque ligne doit finir par le bon résultat : 7, 14, 21... jusqu'à 70.")`,
      indices: ['À chaque tour, <code>n</code> vaut 1, puis 2, puis 3…', 'Sous le <code>for</code>, ajoute une ligne décalée : <code>print(7 * n)</code>'],
      solution: 'for n in range(1, 11):\n    print("7 x", n, "=", 7 * n)' },
  ],
}
