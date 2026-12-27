export default {
  id: 'conditions',
  titre: 'Choisir son chemin',
  resume: 'Si… sinon : if et else',
  code: `meteo = input("Météo ? ")
if meteo == "pluie":
    print("Parapluie !")
else:
    print("Lunettes !")`,
  etapes: [
    { texte: 'Un programme peut prendre des décisions. C’est comme un chemin qui se sépare en deux.',
      scene: { route: { type: 'route', x: 400, y: 220, choix: '' }, pixel: { type: 'robot', x: 120, y: 220, mini: true } } },
    { ligne: 1, texte: 'La personne répond « pluie ». Le mot est rangé dans <code>meteo</code>.',
      scene: { m: { type: 'jeton', x: 120, y: 90, texte: '"pluie"', genre: 'texte' }, ciel: { type: 'pluie', x: 330, y: 70 } } },
    { ligne: 2, texte: '<code>if</code> veut dire « si ». Pixel se pose la question : est-ce que <code>meteo</code> est égal à "pluie" ? Le <code>==</code> compare deux choses.',
      scene: { pixel: { x: 335 }, m: { x: 185 } } },
    { ligne: 3, texte: 'Oui ! Pixel prend le chemin du haut et fait les lignes <b>décalées</b> sous le <code>if</code>. Le chemin du bas est ignoré.',
      scene: { route: { choix: 'oui' }, pixel: { x: 590, y: 100 }, objet: { type: 'parapluie', x: 700, y: 95 } } },
    { ligne: 1, texte: 'On recommence, mais cette fois la réponse est « soleil ».',
      scene: { objet: null, route: { choix: '' }, pixel: { x: 120, y: 220 }, m: { x: 120, texte: '"soleil"' }, ciel: null, soleil: { type: 'soleil', x: 355, y: 70 } } },
    { ligne: 2, texte: 'Est-ce que <code>meteo</code> est égal à "pluie" ? Non.',
      scene: { pixel: { x: 335 }, m: { x: 185 } } },
    { ligne: 5, texte: 'Alors Pixel prend le chemin du bas : <code>else</code> veut dire « sinon ».',
      scene: { route: { choix: 'non' }, pixel: { x: 590, y: 340 }, objet2: { type: 'lunettes', x: 700, y: 340 } } },
    { texte: 'N’oublie pas les deux-points <code>:</code> et le décalage. Pour comparer des nombres, il y a aussi <code>&lt;</code> (plus petit), <code>&gt;</code> (plus grand) et <code>&gt;=</code> (plus grand ou égal).',
      scene: { pixel: { joie: true } } },
  ],
  missions: [
    { titre: 'Le mot de passe',
      consigne: 'Si le mot de passe est <code>banane</code>, affiche <samp>Bienvenue</samp>. Sinon, affiche <samp>Interdit</samp>.',
      depart: 'mot = input("Mot de passe ? ")\nif mot == "banane":\n    print("...")\n',
      controle: `
exige(compte("If") >= 1, "Utilise if pour choisir.")
r = essai(["banane"])
exige(r.contient("bienvenue") and not r.contient("interdit"), "Avec « banane », il faut afficher Bienvenue, et seulement ça.")
r = essai(["citron"])
exige(r.contient("interdit") and not r.contient("bienvenue"), "Avec un mauvais mot de passe, il faut afficher Interdit, et seulement ça.")`,
      indices: ['Remplace d’abord les trois petits points.', 'Ajoute <code>else:</code> tout à gauche, puis un <code>print</code> décalé en dessous.'],
      solution: 'mot = input("Mot de passe ? ")\nif mot == "banane":\n    print("Bienvenue")\nelse:\n    print("Interdit")' },
    { titre: 'Le grand manège',
      consigne: 'Pour monter dans le manège, il faut mesurer <b>120 cm ou plus</b>. Demande la taille, puis affiche <samp>Monte</samp> ou <samp>Trop petit</samp>.',
      depart: 'taille = int(input("Ta taille en cm ? "))\n',
      controle: `
exige(compte("If") >= 1, "Utilise if pour choisir.")
for t in [150, 121, 90, 119, 120]:
    r = essai([t])
    bon, faux = ("monte", "trop petit") if t >= 120 else ("trop petit", "monte")
    exige(r.contient(bon) and not r.contient(faux), f"Avec une taille de {t} cm, il faut afficher « {bon.capitalize()} ».")`,
      indices: ['« 120 ou plus » s’écrit <code>taille >= 120</code>.', 'Commence par <code>if taille >= 120:</code> et n’oublie pas le <code>else:</code>.'],
      solution: 'taille = int(input("Ta taille en cm ? "))\nif taille >= 120:\n    print("Monte")\nelse:\n    print("Trop petit")' },
    { titre: 'Le thermomètre',
      consigne: 'Trois chemins ! Avec <code>elif</code> (« sinon, si »), affiche :<ul><li><samp>Froid</samp> si la température est plus petite que 10</li><li><samp>Bon</samp> si elle est plus petite que 25</li><li><samp>Chaud</samp> sinon</li></ul>',
      depart: 'temp = int(input("Température ? "))\nif temp < 10:\n    print("Froid")\nelif temp < 25:\n',
      controle: `
exige(compte("If") >= 2, "Il faut trois chemins : if, elif et else.")
for t, mot in [(0, "froid"), (9, "froid"), (10, "bon"), (18, "bon"), (25, "chaud"), (35, "chaud")]:
    r = essai([t])
    trouves = [m for m in ("froid", "bon", "chaud") if r.contient(m)]
    exige(trouves == [mot], f"À {t} degrés, il faut afficher « {mot.capitalize()} », et seulement ça.")`,
      indices: ['Sous le <code>elif</code>, ajoute un <code>print</code> décalé.', 'Termine avec <code>else:</code> pour tous les autres cas.'],
      solution: 'temp = int(input("Température ? "))\nif temp < 10:\n    print("Froid")\nelif temp < 25:\n    print("Bon")\nelse:\n    print("Chaud")' },
  ],
}
