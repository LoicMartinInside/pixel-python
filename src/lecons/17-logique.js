export default {
  id: 'logique',
  titre: 'Le coffre à deux serrures',
  resume: 'Combiner avec and, or et not',
  code: `cle = input("Clé ? ")
nombre = int(input("Nombre ? "))
if cle == "rouge" and nombre == 7:
    print("Ouvert !")
else:
    print("Fermé !")`,
  etapes: [
    { texte: 'Ce coffre a deux serrures : il faut la clé rouge <b>et</b> le nombre 7. Une seule condition ne suffit pas.',
      scene: { coffre: { type: 'coffre', x: 620, y: 320 }, pixel: { type: 'robot', x: 130, y: 280 } } },
    { ligne: 1, texte: 'Le joueur donne la clé rouge…',
      scene: { a: { type: 'jeton', x: 130, y: 90, texte: '"rouge"', genre: 'texte' } } },
    { ligne: 2, texte: '… et le nombre 3.',
      scene: { b: { type: 'jeton', x: 260, y: 90, texte: '3', genre: 'nombre' } } },
    { ligne: 3, texte: '<code>and</code> veut dire « et » : les <b>deux</b> conditions doivent être vraies. La clé est bonne, mais pas le nombre.',
      scene: { q1: { type: 'question', x: 340, y: 210, texte: 'clé rouge ?', reponse: 'oui' }, q2: { type: 'question', x: 340, y: 320, texte: 'nombre 7 ?', reponse: 'non' } } },
    { ligne: 6, texte: 'Le coffre reste fermé.', scene: { ecran: { type: 'ecran', x: 640, y: 95, lignes: ['Fermé !'], mini: true } } },
    { ligne: 4, texte: 'Avec le nombre 7, les deux conditions sont vraies : le coffre s’ouvre !',
      scene: { b: { texte: '7' }, q2: { reponse: 'oui' }, coffre: { ouvert: true }, ecran: { lignes: ['Ouvert !'] }, pixel: { joie: true } } },
    { texte: '<code>or</code> veut dire « ou » : il suffit qu’<b>une seule</b> condition soit vraie. Et tu connais déjà <code>not</code>, qui donne le contraire. Attention, il faut toujours écrire deux conditions complètes, une de chaque côté.',
      scene: {} },
  ],
  missions: [
    { titre: 'Les montagnes russes',
      consigne: 'Pour monter, il faut avoir <b>au moins 8 ans</b> et mesurer <b>au moins 130 cm</b>. Affiche <samp>Monte</samp> ou <samp>Attends</samp>.',
      depart: 'age = int(input("Âge ? "))\ntaille = int(input("Taille ? "))\n',
      controle: `
for a, t in [(10, 140), (8, 130), (7, 150), (12, 120), (5, 100)]:
    r = essai([a, t])
    bon, faux = ("monte", "attends") if a >= 8 and t >= 130 else ("attends", "monte")
    exige(r.contient(bon) and not r.contient(faux), f"Avec {a} ans et {t} cm, il faut afficher « {bon.capitalize()} », et seulement ça.")`,
      indices: ['Il faut que les deux conditions soient vraies : c’est <code>and</code>.', '<code>if age >= 8 and taille >= 130:</code>'],
      solution: 'age = int(input("Âge ? "))\ntaille = int(input("Taille ? "))\nif age >= 8 and taille >= 130:\n    print("Monte")\nelse:\n    print("Attends")' },
    { titre: 'Bientôt le week-end ?',
      consigne: 'Demande le jour. Si c’est <code>samedi</code> ou <code>dimanche</code>, affiche <samp>On joue</samp>. Sinon, affiche <samp>Au travail</samp>.',
      depart: 'jour = input("Quel jour ? ")\n',
      controle: `
for j in ["samedi", "dimanche"]:
    r = essai([j])
    exige(r.contient("on joue") and not r.contient("au travail"), f"Avec {j}, il faut afficher « On joue », et seulement ça.")
for j in ["lundi", "jeudi"]:
    r = essai([j])
    exige(not r.contient("on joue"), f"Avec {j}, on ne joue pas ! As-tu bien écrit jour == des deux côtés du or ?")
    exige(r.contient("au travail"), f"Avec {j}, il faut afficher « Au travail ».")`,
      indices: ['Une seule des deux conditions suffit : c’est <code>or</code>.', 'Il faut répéter la variable : <code>jour == "samedi" or jour == "dimanche"</code>'],
      solution: 'jour = input("Quel jour ? ")\nif jour == "samedi" or jour == "dimanche":\n    print("On joue")\nelse:\n    print("Au travail")' },
    { titre: 'Énigme : la porte du dragon',
      consigne: 'Le dragon demande un nombre et dit :<br><i>« Ma porte s’ouvre pour les nombres de 10 à 20, 10 et 20 compris. Mais je déteste le 13 ! »</i><br>Affiche <samp>Ouverte</samp> ou <samp>Fermée</samp>.',
      depart: '',
      controle: `
exige(compte("input") >= 1, "Le dragon demande un nombre : utilise input.")
for n in [15, 10, 20, 9, 21, 13, 3, 100]:
    r = essai([n])
    bon, faux = ("ouverte", "fermée") if 10 <= n <= 20 and n != 13 else ("fermée", "ouverte")
    exige(r.contient(bon) and not r.contient(faux), f"Avec le nombre {n}, il faut afficher « {bon.capitalize()} », et seulement ça.")`,
      indices: ['N’oublie pas de transformer la réponse en nombre avec <code>int</code>.', 'Il y a trois conditions à réunir : au moins 10, au plus 20, et différent de 13.', 'On peut enchaîner plusieurs <code>and</code> à la suite.'],
      solution: 'n = int(input("Nombre ? "))\nif n >= 10 and n <= 20 and n != 13:\n    print("Ouverte")\nelse:\n    print("Fermée")' },
  ],
}
