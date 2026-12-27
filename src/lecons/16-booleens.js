export default {
  id: 'booleens',
  titre: 'Vrai ou faux ?',
  resume: 'Les booléens',
  code: `age = 10
grand = age >= 8
print(grand)
porte = False
porte = not porte
if porte:
    print("Entre !")`,
  etapes: [
    { texte: 'Tu connais les textes et les nombres. Voici les <b>booléens</b>. Ils n’ont que deux valeurs : <code>True</code>, « vrai », et <code>False</code>, « faux ». Comme un interrupteur !',
      scene: { a: { type: 'interrupteur', x: 280, y: 220, nom: 'True', vrai: true }, b: { type: 'interrupteur', x: 520, y: 220, nom: 'False', vrai: false } } },
    { ligne: 2, texte: 'Une comparaison donne un booléen. Est-ce que 10 &gt;= 8 ? Oui, donc <code>grand</code> contient <code>True</code>.',
      scene: { a: null, b: null, q: { type: 'question', x: 200, y: 100, texte: '10 >= 8 ?', reponse: 'oui' }, g: { type: 'interrupteur', x: 200, y: 290, nom: 'grand', vrai: true } } },
    { ligne: 3, texte: 'On peut l’afficher comme n’importe quelle variable. <code>True</code> s’écrit avec une majuscule et <b>sans guillemets</b> : ce n’est pas un texte.',
      scene: { ecran: { type: 'ecran', x: 620, y: 110, lignes: ['True'], mini: true } } },
    { ligne: 4, texte: 'Un booléen sert aussi à se souvenir d’un état. Au début, la porte est fermée : <code>False</code>.',
      scene: { q: null, p: { type: 'interrupteur', x: 440, y: 290, nom: 'porte', vrai: false } } },
    { ligne: 5, texte: '<code>not</code> donne le <b>contraire</b>. <code>porte = not porte</code> bascule l’interrupteur : faux devient vrai, et vrai devient faux.',
      scene: { p: { vrai: true } } },
    { ligne: 6, texte: 'Avec un booléen, <code>if porte:</code> suffit. Pas besoin d’écrire <code>== True</code>.', scene: {} },
    { ligne: 7, texte: 'La porte est ouverte : on entre !', scene: { ecran: { lignes: ['True', 'Entre !'] } } },
  ],
  missions: [
    { titre: 'Le scanner de nombres',
      consigne: 'Demande un nombre et range trois booléens, <b>sans utiliser</b> <code>if</code> :<ul><li><code>positif</code> : est-il plus grand que 0 ?</li><li><code>pair</code> : est-il pair ?</li><li><code>geant</code> : est-il plus grand que 1000 ?</li></ul>Affiche-les ensuite dans cet ordre.',
      depart: 'n = int(input("Un nombre ? "))\n',
      controle: `
for n in [4, -3, 5001, 0, 2000]:
    r = essai([n])
    buts = {"positif": n > 0, "pair": n % 2 == 0, "geant": n > 1000}
    for nom, but in buts.items():
        exige(nom in r.variables, f"Je ne trouve pas la variable « {nom} ».")
        v = r.variables[nom]
        exige(isinstance(v, bool), f"La variable {nom} doit contenir True ou False, sans guillemets.")
        exige(v == but, f"Avec le nombre {n}, {nom} devrait valoir {but}.")
    mots = [m for l in r.lignes for m in l.replace(",", " ").split() if m in ("True", "False")]
    exige(mots == [str(b) for b in buts.values()], "Affiche les trois variables, dans l'ordre : positif, pair, geant.")
exige(compte("If", "IfExp") == 0, "Tout est bon ! Essaie maintenant sans if : une comparaison donne déjà True ou False.")`,
      indices: ['Range directement la comparaison : <code>positif = n > 0</code>', 'Pour <code>pair</code>, pense au reste de la division par 2.'],
      solution: 'n = int(input("Un nombre ? "))\npositif = n > 0\npair = n % 2 == 0\ngeant = n > 1000\nprint(positif)\nprint(pair)\nprint(geant)' },
    { titre: 'La lampe magique',
      consigne: 'La lampe est éteinte. À chaque appui, elle <b>change d’état</b>. Demande combien de fois on appuie, bascule la variable <code>lampe</code> autant de fois, puis affiche <samp>Allumée</samp> ou <samp>Éteinte</samp>.',
      depart: 'lampe = False\nappuis = int(input("Combien d\'appuis ? "))\n',
      controle: `
for n in [1, 2, 0, 7, 10]:
    r = essai([n])
    v = r.variables.get("lampe")
    exige(isinstance(v, bool), "La variable lampe doit rester un booléen : True ou False.")
    exige(v == (n % 2 == 1), f"Après {n} appui(s), lampe devrait valoir {n % 2 == 1}.")
    texte = simple(r.texte).replace("éteinte", "eteinte").replace("allumee", "allumée")
    bon, faux = ("allumée", "eteinte") if v else ("eteinte", "allumée")
    exige(bon in texte and faux not in texte, f"Après {n} appui(s), il faut afficher « {'Allumée' if v else 'Éteinte'} », et seulement ça.")`,
      indices: ['Fais une boucle avec autant de tours que d’appuis.', 'Dans la boucle : <code>lampe = not lampe</code>', 'Après la boucle, <code>if lampe:</code> suffit pour choisir.'],
      solution: 'lampe = False\nappuis = int(input("Combien d\'appuis ? "))\nfor i in range(appuis):\n    lampe = not lampe\nif lampe:\n    print("Allumée")\nelse:\n    print("Éteinte")' },
    { titre: 'Énigme : le gardien',
      consigne: 'Le gardien n’accepte que les mots de passe solides : <b>au moins 8 caractères</b>, avec <b>au moins un chiffre</b>. Écris la fonction <code>solide(mot)</code>, qui renvoie <code>True</code> ou <code>False</code>. Par exemple, <code>dragon2024</code> est solide.',
      depart: 'def solide(mot):\n',
      controle: `
r = essai()
f = r.variables.get("solide")
exige(callable(f), "Je ne trouve pas la fonction solide.")
for m, but, pourquoi in [("dragon2024", True, "il est assez long et il a des chiffres"), ("dragon", False, "il est trop court et n'a pas de chiffre"), ("abc1", False, "il est trop court"),
                         ("abracadabra", False, "il n'a pas de chiffre"), ("7cerises", True, "il a juste 8 caractères et un chiffre au début"), ("cerises7", True, "son chiffre est à la fin"), ("cerise7", False, "il n'a que 7 caractères")]:
    v = f(m)
    exige(isinstance(v, bool), f"solide(\\"{m}\\") doit renvoyer True ou False avec return, mais renvoie {v!r}.")
    exige(v == but, f"solide(\\"{m}\\") devrait renvoyer {but} : {pourquoi}.")`,
      indices: ['Si le mot est trop court, réponds tout de suite : <code>return False</code>.', 'Prépare <code>chiffre = False</code>. Visite chaque caractère : si tu trouves un chiffre, <code>chiffre</code> devient <code>True</code>.', 'Pour reconnaître un chiffre : <code>if c in "0123456789":</code>', 'À la fin, renvoie <code>chiffre</code>, après la boucle et pas dedans.'],
      solution: 'def solide(mot):\n    if len(mot) < 8:\n        return False\n    chiffre = False\n    for c in mot:\n        if c in "0123456789":\n            chiffre = True\n    return chiffre\n\nprint(solide("dragon2024"))' },
  ],
}
