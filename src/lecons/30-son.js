const n = (x, y, couleur) => ({ type: 'musique', x, y, couleur })
export default {
  id: 'son',
  titre: 'L’ordinateur musicien',
  resume: 'Jouer des notes',
  code: `from pixel import *

note("do", 0.5)
note("mi", 0.5)
pause(0.5)
for n in ["do", "ré", "mi"]:
    note(n, 0.25)`,
  etapes: [
    { texte: 'Un son, c’est de l’air qui vibre. Si ça vibre vite, le son est aigu ; si ça vibre lentement, il est grave. L’ordinateur sait faire vibrer le haut-parleur !',
      scene: { pixel: { type: 'robot', x: 130, y: 280 } } },
    { ligne: 3, texte: '<code>note("do", 0.5)</code> joue un do pendant une demi-seconde. Le nombre à virgule s’écrit avec un <b>point</b>.',
      scene: { pixel: { bras: true }, a: n(280, 300) } },
    { ligne: 4, texte: 'Le programme attend la fin de la note, puis passe à la suivante. Le mi est plus aigu.', scene: { b: n(380, 220, '#ffc42e') } },
    { ligne: 5, texte: '<code>pause(0.5)</code> attend une demi-seconde sans bruit. En musique, le silence compte aussi.', scene: { pixel: { bras: false } } },
    { ligne: 7, texte: 'Avec une liste et une boucle, on joue toute une mélodie en deux lignes.',
      scene: { pixel: { bras: true }, c: n(500, 300), d: n(590, 260, '#0fa3a3'), e: n(680, 220, '#ffc42e') } },
    { texte: 'Les notes sont : do, ré, mi, fa, sol, la, si. Pour le do aigu qui vient après, écris <code>"do2"</code>. Vérifie que le son de l’ordinateur est allumé !',
      scene: { pixel: { joie: true } } },
  ],
  missions: [
    { titre: 'Monter la gamme',
      consigne: 'Joue toute la gamme, du do au do aigu : do, ré, mi, fa, sol, la, si, do2. Utilise une liste et <b>un seul</b> <code>note</code>.',
      depart: 'from pixel import *\n\n',
      controle: `
r = essai()
gamme = ["do", "ré", "mi", "fa", "sol", "la", "si", "do2"]
exige(r.notes, "Je n'entends rien. Utilise note.")
exige(r.notes == gamme, f"J'ai entendu : {', '.join(r.notes[:12])}. Il faut les 8 notes de la gamme, dans l'ordre.")
exige(compte("note") == 1 and compte("For") >= 1, "La gamme est juste ! Essaie avec une boucle for et un seul note.")`,
      indices: ['Mets les 8 notes dans une liste.', '<code>for n in gamme:</code> puis, décalé, <code>note(n, 0.3)</code>'],
      solution: 'from pixel import *\n\ngamme = ["do", "ré", "mi", "fa", "sol", "la", "si", "do2"]\nfor n in gamme:\n    note(n, 0.3)' },
    { titre: 'Frère Jacques',
      consigne: 'Le début de la chanson fait <b>do ré mi do</b>, deux fois, puis <b>mi fa sol</b>, deux fois. Écris une fonction <code>jouer(notes)</code> qui joue une liste de notes, et sers-t’en pour la chanson.',
      depart: 'from pixel import *\n\ndef jouer(notes):\n',
      controle: `
r = essai()
exige(callable(r.variables.get("jouer")), "Je ne trouve pas la fonction jouer.")
air = ["do", "ré", "mi", "do"] * 2 + ["mi", "fa", "sol"] * 2
exige(r.notes, "Je n'entends rien. As-tu appelé ta fonction ?")
exige(r.notes == air, f"J'ai entendu : {', '.join(r.notes[:16])}. Il faut do ré mi do deux fois, puis mi fa sol deux fois.")
exige(compte("note") == 1, "C'est juste ! Mais note ne doit apparaître qu'une fois, dans la fonction jouer.")`,
      indices: ['Dans la fonction, une boucle visite la liste <code>notes</code>.', 'Appelle la fonction avec une liste : <code>jouer(["do", "ré", "mi", "do"])</code>'],
      solution: 'from pixel import *\n\ndef jouer(notes):\n    for n in notes:\n        note(n, 0.4)\n\njouer(["do", "ré", "mi", "do"])\njouer(["do", "ré", "mi", "do"])\njouer(["mi", "fa", "sol"])\njouer(["mi", "fa", "sol"])' },
    { titre: 'Ton piano', ecran: true,
      consigne: 'Transforme le clavier en piano ! Le dictionnaire donne la note de chaque touche. Attends une touche, joue sa note, et recommence sans fin. Les autres touches <b>ne font rien</b>.',
      depart: 'from pixel import *\n\npiano = {"q": "do", "s": "ré", "d": "mi", "f": "fa", "g": "sol"}\n',
      controle: `
exige(compte("touche") >= 1, "Attends une touche avec touche().")
r = essai(touches=["q"])
p = r.variables.get("piano")
exige(isinstance(p, dict) and p, "Garde le dictionnaire piano.")
exige(r.notes == [p["q"]] if "q" in p else True, "Quand j'appuie sur q, le piano doit jouer un do.")
cles = list(p)
r = essai(touches=cles + cles[::-1])
exige([n for n in r.notes] == [str(p[k]).lower() for k in cles + cles[::-1]], "Le piano doit jouer la bonne note pour chaque touche, et recommencer sans fin.")
r = essai(touches=["haut", cles[0], "1", cles[-1]])
exige(len(r.notes) == 2, "Les touches qui ne sont pas dans le dictionnaire ne doivent rien jouer.")`,
      indices: ['La boucle <code>while True:</code> ne s’arrête jamais. Tu l’arrêteras avec Stop.', 'Vérifie que la touche existe : <code>if t in piano:</code>', '<code>piano[t]</code> donne le nom de la note à jouer.'],
      solution: 'from pixel import *\n\npiano = {"q": "do", "s": "ré", "d": "mi", "f": "fa", "g": "sol"}\nwhile True:\n    t = touche()\n    if t in piano:\n        note(piano[t], 0.3)' },
  ],
}
