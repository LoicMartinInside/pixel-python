// Moteur JavaScript : lance le programme de l'enfant, explique les erreurs, vérifie les missions.
// Même rôle que src/python/moteur.py, et mêmes résultats rendus à l'écran.
import { parse, tokenizer } from 'acorn'

const FICHIER = 'mission.js'
const MAX_TEXTE = 60_000
const MAX_ELEMENTS = 5_000_000
const SANS_FIN = 'Ton programme ne s’arrête jamais. Regarde ta boucle.'
const ARRETE = 'Ton programme s’est arrêté à cause d’une erreur.'

// Arrêts décidés par le moteur : le message est déjà une explication.
class Arret extends Error {
  constructor(explication, { ligne = null, sansFin = false } = {}) {
    super(explication)
    Object.assign(this, { ligne, sansFin })
  }
}
class Rate extends Error {} // une vérification de mission a échoué ; le message est destiné à l'enfant
class ErreurProgramme extends Error {
  constructor(detail, sansFin) {
    super(detail.explication)
    Object.assign(this, { detail, sansFin })
  }
}

// ───────────── Lecture du programme ─────────────

const OPTIONS = { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: false, locations: true }

// Parcourt l'arbre. `saufFonctions` : sans entrer dans les fonctions.
function* noeuds(n, saufFonctions = false) {
  if (Array.isArray(n)) for (const x of n) yield* noeuds(x, saufFonctions)
  else if (typeof n?.type === 'string') {
    yield n
    if (saufFonctions && /Function/.test(n.type)) return
    for (const [cle, x] of Object.entries(n)) if (cle !== 'loc' && x && typeof x === 'object') yield* noeuds(x, saufFonctions)
  }
}

// Tous les noms créés par un motif de déclaration : a, { a, b }, [a, b]...
const nomsDe = (motif) => {
  if (!motif) return []
  if (motif.type === 'Identifier') return [motif.name]
  if (motif.type === 'ObjectPattern') return motif.properties.flatMap((p) => nomsDe(p.value ?? p.argument))
  if (motif.type === 'ArrayPattern') return motif.elements.flatMap(nomsDe)
  return nomsDe(motif.left ?? motif.argument)
}
const variablesDe = (arbre) => [...new Set(arbre.body.flatMap((n) =>
  n.type === 'VariableDeclaration' ? n.declarations.flatMap((d) => nomsDe(d.id)) : n.type === 'FunctionDeclaration' ? [n.id.name] : []))]
const nomsCrees = (arbre) => [...noeuds(arbre)].flatMap((n) =>
  n.type === 'VariableDeclarator' ? nomsDe(n.id)
    : /Function/.test(n.type) ? [...(n.id ? [n.id.name] : []), ...n.params.flatMap(nomsDe)] : [])

const lire = (code) => {
  const arbre = parse(code, OPTIONS)
  for (const n of noeuds(arbre)) {
    const ligne = n.loc.start.line
    if (/^(Import|Export)/.test(n.type)) throw new Arret('Ici, tout tient dans un seul programme : import et export ne servent pas.', { ligne })
    // Permis en JavaScript, mais c'est presque toujours une faute : if (vies = 0)
    if (/^(If|While|DoWhile)Statement$/.test(n.type) && n.test.type === 'AssignmentExpression' && n.test.operator === '=')
      throw new Arret('Pour comparer deux choses, il faut trois signes égal : ===. Un seul = sert à ranger une valeur dans une variable.', { ligne: n.test.loc.start.line })
  }
  return arbre
}

// ───────────── Boucles sans fin ─────────────

const BOUCLE = /^(For|ForIn|ForOf|While|DoWhile)Statement$/

// Les variables simples lues par la condition d'une boucle, et ce qu'on peut en dire sans lancer le programme.
function etudier(boucle) {
  const { test } = boucle
  if (!test) return { noms: [], immobile: false, toujours: /^(For|While|DoWhile)Statement$/.test(boucle.type) }
  const noms = [...new Set([...noeuds(test)].filter((n) => n.type === 'Identifier').map((n) => n.name))]
  const simple = [...noeuds(test)].every((n) => /^(Identifier|Literal|BinaryExpression|LogicalExpression|UnaryExpression)$/.test(n.type))
  const touches = new Set()
  let appels = false
  for (const n of noeuds([boucle.body, boucle.update].filter(Boolean))) {
    if (n.type === 'AssignmentExpression') nomsDe(n.left).forEach((x) => touches.add(x))
    if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') touches.add(n.argument.name)
    // Un appel à une fonction de l'enfant peut changer la variable sans qu'on le voie ici.
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && !/^(prompt|alert|Number|String)$/.test(n.callee.name)) appels = true
  }
  return {
    noms,
    immobile: simple && noms.length > 0 && !appels && !noms.some((n) => touches.has(n)),
    toujours: simple && noms.length === 0,
  }
}

function expliquerBoucle(boucle, valeurs) {
  const { noms, immobile, toujours } = etudier(boucle)
  if (toujours && ![...noeuds(boucle.body, true)].some((n) => /^(Break|Return)Statement$/.test(n.type)))
    return 'Cette boucle ne s’arrête jamais : rien ne lui dit de finir. Ajoute un break, ou une condition entre les parenthèses.'
  if (immobile)
    return `Cette boucle ne s’arrête jamais : ${noms.map((n) => `« ${n} »`).join(' et ')} ne change${noms.length > 1 ? 'nt' : ''} pas dans la boucle, alors la condition reste toujours vraie.`
  const connues = Object.entries(valeurs)
    .filter(([, v]) => ['number', 'string', 'boolean'].includes(typeof v) && montrer(v).length < 30)
    .map(([n, v]) => `${n} vaut ${montrer(v)}`)
  return 'Cette boucle tourne depuis trop longtemps. '
    + (connues.length ? `En ce moment, ${connues.join(' et ')}. Est-ce que la condition peut devenir fausse ?` : 'Vérifie qu’elle peut vraiment s’arrêter.')
}

// Ajoute un point de contrôle à chaque tour de boucle, sans décaler les lignes du programme.
function surveiller(code, arbre) {
  const ajouts = []
  const boucles = [...noeuds(arbre)].filter((n) => BOUCLE.test(n.type))
  boucles.forEach((b, i) => {
    const lues = etudier(b).noms.map((n) => `${n}:()=>${n}`).join()
    ajouts.push([b.body.start, 1, `{if(__tour())__stop(${i},{${lues}});`], [b.body.end, 0, '}'])
  })
  // À la même place, on ferme un bloc avant d'en ouvrir un autre. On part de la fin pour garder les positions justes.
  ajouts.sort((a, b) => b[0] - a[0] || b[1] - a[1])
  for (const [place, , texte] of ajouts) code = code.slice(0, place) + texte + code.slice(place)
  return { code, boucles }
}

// ───────────── Affichage ─────────────

/** Une valeur comme console.log la montre : les textes n'ont de guillemets que dans une liste ou un objet. */
export function montrer(v, dedans = false, vus = []) {
  if (typeof v === 'string') return dedans ? JSON.stringify(v) : v
  if (typeof v === 'function') return v.name ? `[fonction ${v.name}]` : '[fonction]'
  if (typeof v === 'bigint') return `${v}n`
  if (v === null || typeof v !== 'object') return Object.is(v, -0) ? '0' : String(v)
  if (v instanceof Error) return `${v.name}: ${v.message}`
  if (vus.includes(v)) return '[boucle]'
  const suite = [...vus, v]
  if (Array.isArray(v)) return `[${Array.from(v.length > 1000 ? v.slice(0, 1000) : v, (x) => montrer(x, true, suite)).join(', ')}${v.length > 1000 ? ', …' : ''}]`
  if (v instanceof Set) return montrer([...v], true, suite)
  if (v instanceof Map) return montrer(Object.fromEntries(v), true, suite)
  if (v instanceof Date) return v.toString()
  const paires = Object.entries(v).map(([c, x]) => `${c}: ${montrer(x, true, suite)}`)
  return paires.length ? `{ ${paires.join(', ')} }` : '{}'
}

// ───────────── Erreurs expliquées ─────────────

// Nombre de lettres à ajouter, enlever, changer ou échanger pour passer d'un mot à l'autre.
function ecart(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}
function proche(nom, connus) {
  const meme = connus.find((c) => c.toLowerCase() === nom.toLowerCase())
  if (meme) return meme
  if (nom.length < 3) return null // trop court pour deviner : « i » n'est pas « if »
  const [meilleur] = connus.map((c) => [ecart(nom, c), c]).sort((a, b) => a[0] - b[0])
  return meilleur && meilleur[0] <= Math.max(1, Math.floor(Math.min(nom.length, meilleur[1].length) / 3)) ? meilleur[1] : null
}

const CONNUS = ['console', 'prompt', 'alert', 'Number', 'String', 'Math', 'let', 'const', 'if', 'else', 'for', 'while', 'function', 'return', 'true', 'false']
// Les enfants arrivent souvent de Python : on leur donne l'équivalent.
const DE_PYTHON = {
  print: 'console.log(...) pour afficher', input: 'prompt(...) pour poser une question', True: 'true, sans majuscule', False: 'false, sans majuscule',
  None: 'null', int: 'Number(...) pour obtenir un nombre', float: 'Number(...) pour obtenir un nombre', str: 'String(...) pour obtenir un texte',
  len: 'mot.length pour compter', range: 'for (let i = 0; i < 3; i++) pour compter les tours', elif: 'else if', def: 'function', and: '&&', or: '||', not: '!',
}
const METHODES_PYTHON = { append: 'push', upper: 'toUpperCase', lower: 'toLowerCase', strip: 'trim', remove: 'splice' }
const enJavaScript = (mot) => `« ${mot} », c’est du Python ! En JavaScript, on écrit ${DE_PYTHON[mot]}.`

const FERME = { '(': ')', '[': ']', '{': '}', '${': '}' }
// Cherche une parenthèse, un crochet ou une accolade sans son double.
function desequilibre(code) {
  const ouverts = []
  try {
    for (const { type, loc } of tokenizer(code, OPTIONS)) {
      const signe = type.label
      const ligne = loc.start.line
      if (FERME[signe]) ouverts.push({ signe, ligne })
      else if ([')', ']', '}'].includes(signe)) {
        const dernier = ouverts.pop()
        if (!dernier) return { ligne, texte: `Il y a un ${signe} en trop : rien n’a été ouvert avant.` }
        if (FERME[dernier.signe] !== signe) return { ligne: dernier.ligne, texte: `Tu as ouvert ${dernier.signe} mais tu ne l’as pas refermé avant le ${signe} suivant.` }
      }
    }
  } catch {
    return null // un caractère illisible : l'erreur de lecture en parle déjà
  }
  const reste = ouverts.pop()
  return reste ? { ligne: reste.ligne, texte: `Tu as ouvert ${reste.signe} mais tu ne l’as jamais refermé.` } : null
}

function expliquerSyntaxe(exc, code) {
  const m = exc.message.replace(/ \(\d+:\d+\)$/, '')
  const ligne = exc.loc.line
  const texteLigne = (code.split('\n')[ligne - 1] ?? '').trim()
  const suite = code.slice(exc.pos)
  const dire = (explication, l = ligne) => ({ type: 'SyntaxError', message: m, ligne: l, explication })
  if (m.includes('Unterminated string')) return dire('Il manque un guillemet " pour fermer ton texte.')
  if (m.includes('Unterminated template')) return dire('Il manque un accent grave ` pour fermer ton texte.')
  if (m.includes('Unterminated comment')) return dire('Ton commentaire commence par /* : il doit finir par */.')
  // Avant « existe déjà » : après une virgule, « i < 3 » ressemble à une deuxième création de i.
  const entete = texteLigne.match(/^for\s*\(let [^{]*/)?.[0]
  if (entete?.includes(',') && !entete.includes(';')) return dire('Les trois parties du for sont séparées par des points-virgules : for (let i = 0; i < 3; i++) {')
  const deja = m.match(/Identifier '(.+)' has already been declared/)
  if (deja) return dire(`La variable « ${deja[1]} » existe déjà. On écrit let une seule fois, pour la créer. Ensuite, on écrit seulement ${deja[1]} = ...`)
  if (texteLigne.startsWith('#')) return dire('En JavaScript, un commentaire commence par //.')
  if (/^[“”«»‘’]/.test(suite)) return dire('Ces guillemets ne sont pas les bons. Il faut utiliser ".')
  if (m.includes('Unexpected character')) return dire('Il y a un caractère que JavaScript ne connaît pas à cet endroit.')
  // Le signe de comparaison retourné : => au lieu de >=
  if (/^(if|else if|while)\b/.test(texteLigne.replace(/^\}\s*/, '')) && /=>|=</.test(texteLigne)) return dire('Pour comparer, le signe égal va en dernier : >= ou <=.')
  const bloc = texteLigne.replace(/^\}\s*/, '').match(/^(elif|if|else|for|while|def|function)\b/)?.[1]
  if (DE_PYTHON[bloc]) return dire(enJavaScript(bloc))
  if (bloc && texteLigne.endsWith(':')) return dire('En JavaScript, pas de deux-points : le bloc va entre accolades { et }.')
  if (/^(if|while|for)$/.test(bloc) && !/^(\}\s*)?(if|while|for)\s*\(/.test(texteLigne)) return dire(`Après ${bloc}, il faut des parenthèses : ${bloc} (...) {`)
  const python = suite.match(/^(and|or|not|elif)\b/)?.[1] ?? texteLigne.match(/^(print|def)\b/)?.[1]
  if (python) return dire(enJavaScript(python))
  const signe = desequilibre(code)
  if (signe) return dire(signe.texte, signe.ligne)
  if (m.includes('Assigning to rvalue')) return dire('Pour comparer deux choses, il faut trois signes égal : ===. À gauche d’un seul =, il faut le nom d’une variable.')
  if (/reserved|keyword/i.test(m)) return dire('Ce mot est réservé à JavaScript. Choisis un autre nom.')
  if (/^else\b/.test(suite)) return dire('Ce else n’a pas de if. Vérifie que l’accolade } du if est juste avant.')
  const avant = code.slice(0, exc.pos)
  if (/["'`\w)]\s*$/.test(avant) && /^["'`\w]/.test(suite) && !avant.endsWith('\n'))
    return dire('Il manque sûrement une virgule entre deux choses, ou des guillemets autour d’un texte.')
  return dire('JavaScript ne comprend pas comment cette ligne est écrite. Regarde bien les guillemets, les parenthèses et les accolades.')
}

// La fonction qui déborde est nommée dans la pile : on cherche où elle s'appelle elle-même.
export function ligneRecursion(pile, arbre) {
  const nom = pile.match(/at (?:\S+\.)?([^\s.]+) \(/)?.[1]
  const fonction = [...noeuds(arbre)].find((n) => (n.type === 'FunctionDeclaration' && n.id.name === nom)
    || (n.type === 'VariableDeclarator' && n.id.name === nom && /Function/.test(n.init?.type)))
  if (!fonction) return null
  const appel = [...noeuds(fonction)].find((n) => n.type === 'CallExpression' && n.callee.name === nom)
  return (appel ?? fonction).loc.start.line
}

function expliquer(exc, code, arbre) {
  if (exc instanceof Arret) return { type: '', message: '', ligne: exc.ligne ?? ligneDe(exc), explication: exc.message }
  if (exc instanceof SyntaxError && exc.loc) return expliquerSyntaxe(exc, code)
  let ligne = ligneDe(exc)
  if (!(exc instanceof Error)) return { type: '', message: '', ligne, explication: `Ton programme s’est arrêté avec throw : ${montrer(exc).slice(0, 200)}` }
  const m = exc.message
  const crees = arbre ? nomsCrees(arbre) : []
  let texte = 'Quelque chose s’est mal passé sur cette ligne.'
  let r
  if ((r = m.match(/^(.+) is not defined$/))) {
    const nom = r[1]
    const voisin = proche(nom, [...crees, ...CONNUS])
    texte = Object.hasOwn(DE_PYTHON, nom) ? enJavaScript(nom)
      : `JavaScript ne connaît pas « ${nom} ». ` + (voisin && voisin !== nom ? `Voulais-tu écrire « ${voisin} » ?`
        : new RegExp(`(?:^|for *\\()\\s*${nom.replaceAll('$', '\\$')}\\s*(?:=[^=]|of\\b|in\\b)`, 'mu').test(code) ? `Pour créer une variable, mets let devant son nom : let ${nom}`
          : 'Si c’est du texte, mets-le entre guillemets. Si c’est une variable, crée-la avant avec let.')
  } else if ((r = m.match(/^Cannot access '(.+)' before initialization$/))) texte = `Tu utilises « ${r[1]} » avant de l’avoir créée. Mets la ligne let ${r[1]} = ... plus haut.`
  else if (m.startsWith('Assignment to constant')) texte = 'Une boîte créée avec const ne change jamais. Crée-la avec let pour pouvoir la changer.'
  else if ((r = m.match(/^Cannot (?:read|set) properties of (undefined|null)(?: \((?:reading|setting) '(.+)'\))?/)))
    texte = `${r[1]} veut dire « rien ». Il y a une valeur vide juste avant ${r[2] === undefined ? 'cet endroit' : /^\d+$/.test(r[2]) ? `[${r[2]}]` : `« .${r[2]} »`}.`
  else if ((r = m.match(/^(?:.*\.)?([^.\s]+) is not a function/))) {
    const objet = m.startsWith('console.') ? ['log'] : m.startsWith('Math.') ? Object.getOwnPropertyNames(Math)
      : [...Object.getOwnPropertyNames(String.prototype), ...Object.getOwnPropertyNames(Array.prototype)]
    const voisin = m.includes('.') ? proche(r[1], objet) : null
    texte = m.includes('.') && Object.hasOwn(METHODES_PYTHON, r[1]) ? `« .${r[1]} », c’est du Python ! En JavaScript, on écrit « .${METHODES_PYTHON[r[1]]} ».`
      : voisin && voisin !== r[1] ? `« .${r[1]} » n’existe pas ici. Voulais-tu écrire « .${voisin} » ?`
      : 'Tu as mis des parenthèses après quelque chose qui n’est pas une fonction.'
  } else if (/call stack/.test(m)) {
    texte = 'Ta fonction s’appelle elle-même sans jamais s’arrêter.'
    ligne ??= ligneRecursion(exc.stack, arbre)
  } else if (/Invalid (string|array) length/.test(m)) texte = 'La mémoire est pleine ! Un texte ou une liste grandit sans jamais s’arrêter.'
  else if (/is not iterable/.test(m)) texte = 'On ne peut pas parcourir cette valeur : il faut une liste ou un texte.'
  return { type: exc.name, message: m, ligne, explication: texte }
}

// ───────────── Exécution ─────────────

// Ce qui répond plus tard ne marche pas ici : le programme est déjà fini quand la réponse arrive.
const PLUS_TARD = ['setTimeout', 'setInterval', 'fetch']
const refus = PLUS_TARD.map((nom) => () => { throw new Arret(`« ${nom} » ne marche pas ici : ton programme doit tout faire tout de suite, ligne après ligne.`) })
const fabriquer = (code) => new Function(...PLUS_TARD, 'console', 'prompt', 'alert', '__tour', '__stop', '__variables', code + `\n//# sourceURL=${FICHIER}`)
const lignesDe = (exc) => [...String(exc?.stack ?? '').matchAll(new RegExp(`${FICHIER.replace('.', '\\.')}:(\\d+)`, 'g'))].map((m) => +m[1])
// new Function ajoute des lignes d'en-tête : on mesure le décalage au lieu de le supposer.
let decalage = 0
const ligneDe = (exc) => {
  // Quand la pile déborde, Chromium ne donne que des positions vides (1:1) : voir ligneRecursion.
  return lignesDe(exc).map((n) => n - decalage).find((n) => n >= 1) ?? null
}
try {
  fabriquer('throw new Error()')()
} catch (e) {
  decalage = (lignesDe(e)[0] ?? 1) - 1
}

/** Exécute `code`. Renvoie { variables, exc, arbre }. `interrompu` dit si l'écran demande l'arrêt.
    `hasard` impose la valeur de Math.random(). */
function executer(code, { ecrire, demander, interrompu, hasard }) {
  let arbre = null
  let lues = {}
  let total = 0
  let fini = false // une promesse ne doit pas écrire dans le programme suivant
  const sortir = (texte) => {
    if (fini) return
    total += texte.length
    if (total > MAX_TEXTE) throw new Arret('Ton programme écrit beaucoup trop de lignes ! Il y a sûrement une boucle qui ne s’arrête jamais.')
    ecrire(texte)
  }
  const afficher = (...valeurs) => sortir(valeurs.map((v) => montrer(v)).join(' ') + '\n')
  const ajouter = Array.prototype.push
  const profondeur = Error.stackTraceLimit
  const tirer = Math.random
  try {
    arbre = lire(code)
    const { code: suivi, boucles } = surveiller(code, arbre)
    const stop = (i, valeurs) => {
      const vues = {}
      for (const [n, f] of Object.entries(valeurs)) try { vues[n] = f() } catch { /* pas encore créée */ }
      throw new Arret(expliquerBoucle(boucles[i], vues), { ligne: boucles[i].loc.start.line, sansFin: true })
    }
    const acces = variablesDe(arbre).map((n) => `${n}:()=>${n}`).join()
    // Le programme est dans un bloc : il peut appeler ses variables comme il veut, même « prompt ».
    const programme = fabriquer(`"use strict";{__variables({${acces}});${suivi}\n}`)
    Error.stackTraceLimit = 50
    // Une liste géante ferait tomber toute l'application : on s'arrête bien avant.
    Array.prototype.push = function (...v) {
      if (this.length > MAX_ELEMENTS) throw new RangeError('Invalid array length')
      return ajouter.apply(this, v)
    }
    if (hasard !== undefined) Math.random = () => hasard
    const console = { log: afficher, info: afficher, warn: afficher, error: afficher }
    programme(...refus, console, (question = '') => { sortir(montrer(question)); return demander(sortir) }, afficher, interrompu, stop, (v) => { lues = v })
    const variables = {}
    for (const [n, f] of Object.entries(lues)) variables[n] = f()
    return { variables, exc: null, arbre }
  } catch (exc) {
    return { variables: {}, exc: exc ?? new Arret('Ton programme s’est arrêté avec throw.'), arbre }
  } finally {
    fini = true
    Math.random = tirer
    Array.prototype.push = ajouter
    Error.stackTraceLimit = profondeur
  }
}

/** Bouton « Lancer » : textes et questions passent par l'écran. */
export function lancer(code, { ecrire, demander, interrompu = () => false }) {
  const { exc, arbre } = executer(code, { ecrire, demander: () => demander(), interrompu })
  return { erreur: exc ? expliquer(exc, code, arbre) : null }
}

// ───────────── Vérification ─────────────

/** Compare sans se soucier des majuscules ni des espaces en trop. */
const simple = (texte) => String(texte).toLowerCase().split(/\s+/).filter(Boolean).join(' ')

class Essai {
  constructor(texte, variables) {
    this.texte = texte
    this.variables = variables
    this.lignes = texte.split('\n').map((l) => l.trim()).filter(Boolean)
  }
  contient(morceau) { return simple(this.texte).includes(simple(morceau)) }
  nombres() { return (this.texte.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number) }
}

const SYNTAXE = {
  if: ['IfStatement'], for: ['ForStatement', 'ForOfStatement', 'ForInStatement'], 'for in': ['ForInStatement'], while: ['WhileStatement', 'DoWhileStatement'],
  function: ['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression'], return: ['ReturnStatement'],
}

/** Bouton « Vérifier » : `controle` est le petit programme de test de la mission. */
export function verifier(code, controle, { interrompu = () => false } = {}) {
  let sortie = ''
  const essai = (reponses = [], { hasard } = {}) => {
    const file = reponses.map(String)
    sortie = ''
    const { variables, exc, arbre } = executer(code, {
      ecrire: (t) => { sortie += t },
      demander: (ecrire) => {
        if (!file.length) throw new Arret('Ton programme pose plus de questions que prévu avec prompt().')
        const reponse = file.shift()
        ecrire(reponse + '\n')
        return reponse
      },
      interrompu,
      hasard,
    })
    if (exc) throw new ErreurProgramme(expliquer(exc, code, arbre), exc.sansFin)
    return new Essai(sortie, variables)
  }
  const exige = (condition, message) => { if (!condition) throw new Rate(message) }
  // Nombre d'éléments de syntaxe (if, for, while...) ou d'appels (« console.log ») dans le code.
  const compte = (nom, ou = lire(code)) => [...noeuds(ou)].filter((n) => SYNTAXE[nom]?.includes(n.type)
    || (n.type === 'CallExpression' && code.slice(n.callee.start, n.callee.end) === nom)
    || (n.type === 'VariableDeclaration' && n.kind === nom)).length
  // La fonction `nom` est-elle appelée à l'intérieur d'un while ?
  const dansBoucle = (nom) => [...noeuds(lire(code))].some((n) => SYNTAXE.while.includes(n.type) && compte(nom, n) > 0)
  const resultat = (ok, message, erreur = null) => ({ ok, message, erreur, sortie, image: [] })
  try {
    lire(code)
  } catch (exc) {
    return resultat(false, 'JavaScript n’arrive pas à lire ton programme.', expliquer(exc, code, null))
  }
  try {
    new Function('essai', 'exige', 'compte', 'dansBoucle', 'simple', 'code', `"use strict";${controle}`)(essai, exige, compte, dansBoucle, simple, code)
    return resultat(true, '')
  } catch (exc) {
    if (exc instanceof ErreurProgramme) return resultat(false, exc.sansFin ? SANS_FIN : ARRETE, exc.detail)
    if (exc instanceof Rate) return resultat(false, exc.message)
    // Le contrôle a appelé une fonction de l'enfant, et c'est elle qui a planté.
    if (exc instanceof Arret || lignesDe(exc).length) return resultat(false, exc.sansFin ? SANS_FIN : ARRETE, expliquer(exc, code, lire(code)))
    return resultat(false, 'Je n’arrive pas à vérifier : une variable ou une fonction ne donne pas le genre de valeur attendu. Relis la consigne.')
  }
}
