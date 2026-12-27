export default {
  id: 'fichiers',
  titre: 'Se souvenir pour toujours',
  resume: 'Lire et écrire des fichiers',
  code: `with open("notes.txt", "w") as f:
    f.write("Jour 1\\n")
with open("notes.txt", "a") as f:
    f.write("Jour 2\\n")
with open("notes.txt") as f:
    for ligne in f:
        print(ligne.strip())`,
  etapes: [
    { texte: 'La mémoire vive s’efface quand le programme s’arrête. Un <b>fichier</b>, lui, reste sur le disque. C’est comme ça que les jeux gardent tes parties.',
      scene: { pixel: { type: 'robot', x: 160, y: 270 } } },
    { ligne: 1, texte: '<code>open</code> ouvre un fichier. Le <code>"w"</code> veut dire <i>write</i>, « écrire » : le fichier est créé tout neuf. S’il existait déjà, <b>son ancien contenu est effacé</b> !',
      scene: { pixel: { bras: true }, f: { type: 'fichier', x: 430, y: 220, nom: 'notes.txt', lignes: [] } } },
    { ligne: 2, texte: '<code>f.write</code> écrit un texte dedans. Le <code>\\n</code> veut dire « passe à la ligne ».',
      scene: { f: { lignes: ['Jour 1'] } } },
    { ligne: 3, texte: 'À la fin du bloc décalé, <code>with</code> referme le fichier tout seul. On le rouvre avec <code>"a"</code>, comme <i>append</i> : on <b>ajoute à la fin</b> sans rien effacer.',
      scene: { pixel: { bras: false } } },
    { ligne: 4, texte: 'La nouvelle ligne se place après l’ancienne.', scene: { f: { lignes: ['Jour 1', 'Jour 2'] } } },
    { ligne: 5, texte: 'Sans lettre, on ouvre le fichier pour le <b>lire</b>.', scene: { ecran: { type: 'ecran', x: 670, y: 220, lignes: [], mini: true } } },
    { ligne: 7, texte: 'La boucle lit le fichier ligne par ligne. <code>strip()</code> enlève le passage à la ligne caché au bout.',
      scene: { ecran: { lignes: ['Jour 1', 'Jour 2'] } } },
    { texte: 'Tes fichiers vont dans <b>un espace à toi</b>, bien protégé : tu ne peux rien abîmer sur l’ordinateur. Tu les verras à droite de l’éditeur.',
      scene: { pixel: { joie: true } } },
  ],
  missions: [
    { titre: 'Le journal secret', fichiers: {},
      consigne: 'Demande au joueur ce qu’il a fait aujourd’hui, et <b>ajoute</b> sa réponse à la fin du fichier <code>journal.txt</code>, sur une nouvelle ligne. Lance ton programme plusieurs fois : le journal doit grandir !',
      depart: 'texte = input("Cher journal... ")\n',
      controle: `
r = essai(["J'ai vu un dragon"])
exige("journal.txt" in r.fichiers, "Je ne trouve pas le fichier journal.txt. Vérifie son nom.")
exige("J'ai vu un dragon" in r.fichiers["journal.txt"], "La réponse du joueur n'est pas dans le fichier.")
r = essai(["Mardi"], fichiers={"journal.txt": "Lundi\\n"})
j = r.fichiers.get("journal.txt", "")
exige("Lundi" in j, "Les anciennes pages du journal ont disparu ! Il faut ajouter à la fin, pas tout effacer.")
exige([l.strip() for l in j.splitlines() if l.strip()] == ["Lundi", "Mardi"], "Chaque réponse doit être sur sa propre ligne.")
exige(j.endswith("\\n"), "Passe à la ligne après la réponse avec \\\\n, sinon la prochaine sera collée.")`,
      indices: ['Quelle lettre ouvre un fichier pour ajouter à la fin ?', '<code>with open("journal.txt", "a") as f:</code>', 'On peut coller le passage à la ligne : <code>f.write(texte + "\\n")</code>'],
      solution: 'texte = input("Cher journal... ")\nwith open("journal.txt", "a") as f:\n    f.write(texte + "\\n")' },
    { titre: 'Relire le parchemin', fichiers: { 'parchemin.txt': 'Suis la rivière\nTourne au vieux chêne\nCreuse sous la pierre\n' },
      consigne: 'Le fichier <code>parchemin.txt</code> donne le chemin du trésor. Affiche ses lignes avec leur <b>numéro</b> : <samp>1 Suis la rivière</samp>, et ainsi de suite.',
      depart: '',
      controle: `
exige(compte("open") >= 1, "Ouvre le fichier avec open.")
for t in ["Suis la rivière\\nTourne au vieux chêne\\nCreuse sous la pierre\\n", "Nord\\nSud\\n"]:
    r = essai(fichiers={"parchemin.txt": t})
    exige(r.fichiers.get("parchemin.txt") == t, "Le parchemin a été modifié ! Ouvre-le seulement pour lire.")
    lignes = t.splitlines()
    exige(len(r.lignes) == len(lignes), f"Le fichier a {len(lignes)} lignes, mais j'en vois {len(r.lignes)} à l'écran.")
    for i, l in enumerate(lignes, 1):
        exige(l in r.lignes[i - 1], f"Je devrais voir « {l} » sur la ligne {i}.")
        exige(r.lignes[i - 1].startswith(str(i)), f"La ligne {i} doit commencer par son numéro.")`,
      indices: ['Pour lire, <code>open</code> n’a pas besoin de lettre.', 'Prépare un compteur avant la boucle <code>for ligne in f:</code>, et ajoute-lui 1 à chaque tour.', '<code>print(numero, ligne.strip())</code>'],
      solution: 'numero = 1\nwith open("parchemin.txt") as f:\n    for ligne in f:\n        print(numero, ligne.strip())\n        numero = numero + 1' },
    { titre: 'Le record', fichiers: { 'record.txt': '50' },
      consigne: 'Le fichier <code>record.txt</code> contient le meilleur score. Demande son score au joueur. S’il bat le record, <b>écris</b> le nouveau dans le fichier et affiche <samp>Nouveau record</samp>. Sinon, affiche le record à battre.',
      depart: 'with open("record.txt") as f:\n    record = int(f.read())\n',
      controle: `
exige(compte("input") >= 1, "Demande son score au joueur avec input.")
for ancien, score in [(50, 80), (100, 101), (50, 20), (50, 50)]:
    r = essai([score], fichiers={"record.txt": str(ancien)})
    f = r.fichiers.get("record.txt", "").strip()
    if score > ancien:
        exige(r.contient("nouveau record"), f"Le record est {ancien} et je fais {score} : il faut afficher Nouveau record.")
        exige(f == str(score), f"Le fichier devrait contenir {score}, mais il contient « {f} ».")
    else:
        exige(not r.contient("nouveau"), f"Le record est {ancien} et je fais {score} : ce n'est pas un nouveau record.")
        exige(f == str(ancien), "Quand le record n'est pas battu, le fichier ne doit pas changer.")
        exige(str(ancien) in r.lignes[-1], f"Affiche le record à battre : {ancien}.")`,
      indices: ['Pour remplacer l’ancien record, ouvre le fichier avec <code>"w"</code>.', 'Un fichier ne contient que du texte : écris <code>str(score)</code>.'],
      solution: 'with open("record.txt") as f:\n    record = int(f.read())\nscore = int(input("Ton score ? "))\nif score > record:\n    with open("record.txt", "w") as f:\n        f.write(str(score))\n    print("Nouveau record")\nelse:\n    print("Record à battre :", record)' },
  ],
}
