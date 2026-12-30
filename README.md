# Pixel Python

Application pour apprendre Python à partir de 10 ans. Chaque leçon commence par une animation pas à pas, suivie de trois missions à programmer dans un éditeur proche de VS Code. Le bouton « Vérifier » teste le programme.

Elle fonctionne sous Linux et Windows, sans connexion et sans installer Python : l'interpréteur (Pyodide) est inclus.

Un deuxième langage, JavaScript, s'ouvre après 25 missions du niveau 1 de Python. Il compte pour l'instant un niveau de neuf leçons.

## Installer

Les fichiers à télécharger sont dans les [versions publiées](https://github.com/LoicMartinInside/pixel-python/releases). Pour les construire soi-même, `npm run dist:linux` et `npm run dist:windows` les déposent dans `release/`.

| Système | Fichier | Utilisation |
| --- | --- | --- |
| Windows | `pixel-python-…-windows.zip` | Extraire tout le dossier, puis ouvrir `Pixel Python.exe` |
| Ubuntu, Debian | `pixel-python-…-linux.deb` | `sudo apt install ./pixel-python-…-linux.deb` |
| Autre Linux | `pixel-python-…-linux.AppImage` (à construire soi-même) | Rendre le fichier exécutable, puis l'ouvrir (demande FUSE 2) |

L'application n'est pas signée : au premier lancement, Windows peut afficher un avertissement SmartScreen (« Informations complémentaires », puis « Exécuter quand même »).

Pour obtenir un installateur Windows classique, lancer `npm run dist:windows-installateur` depuis Windows (ou depuis Linux avec `wine`).

## Quitter et carnet d'exploration

Le bouton « Quitter » (carte et barre de gauche) montre un carnet avant de fermer : idées testées, erreurs rencontrées (« surprises »), programmes réparés (« rebonds »), mots de Python utilisés, missions tentées et réussies. Il propose aussi une expérience pour la prochaine fois, choisie parmi celles dont l'enfant connaît les mots (`IDEES` dans `src/carnet.js`).

Une idée testée est un programme lancé ou vérifié après une modification. Relancer le même programme ne compte pas. Tout reste sur l'ordinateur.

## Mode démonstration

Pour montrer l'application avec tous les niveaux ouverts, au choix :

- `Ctrl+Maj+D` dans l'application, puis de nouveau pour revenir au mode normal ;
- l'option `--demo` au lancement (`"Pixel Python.exe" --demo`, `pixel-python --demo`), ou `npm run demo`.

La progression et les fichiers de l'enfant ne sont pas modifiés. Ce qui est fait en démonstration est oublié à la fermeture.

## Développer

Il faut Node.js 20 ou plus récent.

    npm install
    npm start          # compile et ouvre l'application
    npm run dev        # version navigateur, rechargée à chaque modification
    npm test           # toutes les solutions, tous les codes de départ, les erreurs expliquées
    npm run test:app   # pilote la vraie application (après npm run build)

## Où se trouve quoi

- `src/lecons/` : le contenu, un fichier par leçon.
- `src/scene.js` : les personnages et objets des animations.
- `src/python/moteur.py` : exécution, explication des erreurs, vérification.
- `src/python/turtle.py` : la tortue (les commandes courantes du module `turtle`).
- `src/python/pixel.py` et `src/ecran.js` : l'écran, le clavier et le son (module `pixel`, propre à l'application).
- `src/langages.js` : les langages proposés (niveaux, mots, éditeur, bac à sable) et la condition pour ouvrir JavaScript.
- `src/lecons/javascript/`, `src/javascript/` : les leçons JavaScript, et leur moteur.
- `src/client.js` : le lien entre l'écran et le moteur du langage en cours.
- `src/main.js` : les écrans.
- `electron/main.cjs` : la fenêtre de l'application.

## Fichiers de l'enfant

Les programmes lisent et écrivent dans un espace interne à l'application, sans accès au disque de l'ordinateur. Son contenu est enregistré avec la progression (200 000 caractères au plus) et partagé entre les missions. « Vérifier » travaille toujours sur une copie à part.

## Niveaux

Les niveaux sont décrits dans `src/lecons/index.js`. `requis` est le nombre de missions à réussir dans le niveau précédent pour ouvrir celui-ci (25 sur 33 pour le niveau 2, 22 sur 30 pour les suivants). Un niveau sans leçon s'affiche « en préparation ».

## Ajouter une leçon

Copier un fichier de `src/lecons/`, puis l'ajouter à `src/lecons/index.js` et choisir son dessin dans `VIGNETTES` (`src/main.js`).

**Animation.** Chaque étape indique un `texte`, la `ligne` de code à surligner et ce qui change dans la `scene` (800 × 440). Un objet déjà présent se déplace tout seul vers sa nouvelle position ; `null` le retire.

**Mission.** `controle` est un petit programme Python qui dispose de :

- `essai(reponses, hasard=[...])` lance le programme de l'enfant avec des réponses à `input()` et des tirages `randint` ou `choice` imposés. Le résultat donne `texte`, `lignes`, `variables`, `nombres()`, `contient()`, `traits()`…
- `essai(touches=[...], fichiers={"nom.txt": "texte"})` impose aussi des touches et des fichiers. Quand il n'y a plus de touche à donner, la partie s'arrête. Le résultat donne `fichiers`, `notes`, `couleur(x, y)`, `dernier("cercle")`…
- `essai(images=300, appuis=...)` joue un jeu animé pendant 300 `pause()`. `appuis` donne les touches tenues à chaque image : une liste, ou une fonction qui reçoit la dernière image et pilote le jeu (exemples dans `src/lecons/_pilotes.js`). Le résultat donne `images`.
- Un programme lancé qui tourne 5 s sans `pause()`, `touche()` ni `input()` est arrêté, et la boucle en cause est expliquée. Pendant une vérification, la limite est de 10 s (`src/client.js`).
- Pendant une vérification, le temps est simulé : `pause()` n'attend pas, et `essai(delais=[3.2])` fait comme si le joueur répondait en 3,2 s à la première question ou touche. `r.duree` donne la durée simulée du programme.
- `exige(condition, "message")` affiche le message si la condition est fausse.
- `compte("For")`, `compte("print")` compte les boucles ou les appels dans le code.

Une mission peut afficher à droite de l'éditeur le dessin (`tortue: true`), l'écran (`ecran: true`) ou les fichiers (`fichiers: { 'nom.txt': 'contenu fourni' }`).

`npm test` vérifie que la `solution` réussit et que le code de `depart` échoue.

## Leçons JavaScript

Même format, dans `src/lecons/javascript/`, avec un `id` qui commence par `js-` (la sauvegarde est commune aux deux langages). Le `controle` est écrit en JavaScript et dispose de :

- `essai([réponses], { hasard: 0.5 })`, qui peut imposer la valeur de `Math.random()` et donne `texte`, `lignes`, `variables`, `nombres()` et `contient()` ;
- `exige(condition, "message")` et `simple(texte)` ;
- `compte("if")`, `compte("for")`, `compte("let")`, `compte("console.log")`…, et `dansBoucle("prompt")` pour un appel fait dans un `while`

L'enfant dispose de `console.log`, `prompt` et `alert`. La tortue, l'écran, le son et les fichiers n'existent pas encore en JavaScript. `setTimeout` et `fetch` sont refusés avec une explication.

**Sécurité.** Exécuter du JavaScript demande la permission `unsafe-eval`. Seul le fichier `ouvrier-javascript-….js` la reçoit (`electron/main.cjs`), et il ne peut joindre aucune adresse. Ne pas renommer ce fichier sans adapter cette règle.

## Intégration continue et versions

À chaque envoi sur `main`, GitHub Actions (`.github/workflows/ci.yml`) lance les tests, construit le `.deb` et le zip Windows, puis essaie l'application installée sur les deux systèmes.

Pour préparer une version : changer `version` dans `package.json`, mettre à jour `.github/notes-de-version.md`, puis envoyer une étiquette du même numéro (`git tag v0.1.0 && git push origin v0.1.0`). La CI crée un brouillon avec les fichiers ; il reste à le relire et à le publier sur GitHub.

## Licence

Pixel Python est placé dans le domaine public, autant que la loi le permet, avec [CC0 1.0](LICENSE) : chacun peut le copier, le modifier et le redistribuer, même commercialement, sans demander ni citer l'auteur.

Les composants utilisés gardent leur propre licence : Electron et Monaco (MIT), Pyodide (MPL 2.0), polices Baloo 2, Atkinson Hyperlegible et JetBrains Mono (OFL 1.1), entre autres. `scripts/licences.mjs` réunit leurs textes dans `LICENCES-TIERCES.txt`, livré avec l'application et lisible depuis la carte (« Licences »). Si Pyodide ou Monaco change de version, la construction s'arrête tant que les licences n'ont pas été revérifiées.

**AppImage.** electron-builder y ajoute un lanceur (squashfuse) et six bibliothèques système (libnotify, libappindicator, libindicator, libgconf, libXss, libXtst) dont les licences ne sont pas réunies ici. Pour une diffusion publique sous Linux, utiliser le paquet `.deb`.
