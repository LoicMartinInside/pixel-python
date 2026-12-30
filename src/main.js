import '@fontsource/baloo-2/700.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/700.css'
import './style.css'
import { LANGAGES } from './langages.js'
import { idMission, manque, nombreOuverts, ouvert, reussiesDans } from './niveaux.js'
import { Scene, vignette } from './scene.js'
import { demo, progres } from './progres.js'
import { Moteur } from './client.js'
import { Dessin } from './dessin.js'
import { Ecran } from './ecran.js'
import { Carnet } from './carnet.js'
import { creerEditeur } from './editeur.js'

const app = document.querySelector('#app')
let quitterVue = () => {}

// Le langage en cours, et ce qui en dépend. Tout change ensemble dans choisirLangage().
let langue, lecons, niveaux, moteur, carnet
const outils = {} // par langage : { moteur, etat, carnet }, préparés à la première utilisation

// Le carnet garde la trace des essais. S'il est nouveau, les mots des missions déjà réussies y entrent.
function ouvrirCarnet(l) {
  const connu = progres.carnetDe(l.id)
  const nouveau = new Carnet(connu, l)
  if (connu) return nouveau
  for (const lecon of l.lecons)
    lecon.missions.forEach((m, i) => {
      const id = idMission(lecon, i)
      if (progres.reussie(id)) nouveau.collecter(progres.code(id) ?? '', m.depart)
    })
  progres.poserCarnetDe(l.id, nouveau.total)
  return nouveau
}

function preparerOutils(l) {
  const o = { moteur: new Moteur(l.ouvrier), etat: 'prepare', carnet: ouvrirCarnet(l) } // etat : prepare | pret | panne
  for (const [evenement, etat] of [['pret', 'pret'], ['redemarre', 'prepare'], ['panne', 'panne']])
    o.moteur.addEventListener(evenement, () => { o.etat = etat; afficherStatut() })
  return o
}

function choisirLangage(id) {
  moteur?.arreter()
  langue = LANGAGES[id]
  ;({ lecons, niveaux } = langue)
  ;({ moteur, carnet } = outils[id] ??= preparerOutils(langue))
}
const langageOuvert = (l) => demo || !l.requis || reussiesDans(LANGAGES.python.niveaux[0], progres.reussie) >= l.requis

const el = (html) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}
const brut = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

const LABY = [[0, 0, 400, 50], [0, 250, 400, 50], [0, 0, 50, 300], [350, 0, 50, 200], [120, 100, 50, 150], [240, 50, 50, 130]]
  .map((r) => ['r', ...r, '#14213d']).concat([['c', 85, 90, 24, '#ff5d4d']])
const VIGNETTES = {
  'js-afficher': [{ type: 'ecran', mini: true, lignes: ['Bonjour'] }],
  'js-variables': [{ type: 'boite', nom: 'let', valeur: '5' }],
  'js-calculs': [{ type: 'jeton', texte: '"3" + 2', genre: 'texte' }, '-80 -80 160 160'],
  'js-boucle-for': [{ type: 'de', texte: '++' }, '-80 -80 160 160'],
  'js-boucle-while': [{ type: 'fusee', feu: true }, '-170 -150 340 340'],
  'js-listes': [{ type: 'wagon', valeur: 'zèbre', numero: 2 }],
  'js-fonctions': [{ type: 'machine', nom: 'triple' }, '-125 -130 250 230'],
  'js-grand-jeu': [{ type: 'coffre' }, '-115 -115 230 230'],
  'js-conditions': [{ type: 'parapluie' }, '-85 -80 170 170'],
  afficher: [{ type: 'ecran', mini: true, lignes: ['Bonjour'] }],
  variables: [{ type: 'boite', nom: 'score', valeur: '5' }],
  calculs: [{ type: 'jeton', texte: '3 + 2', genre: 'nombre' }, '-80 -80 160 160'],
  questions: [{ type: 'enfant' }],
  conditions: [{ type: 'parapluie' }, '-85 -80 170 170'],
  'boucle-for': [{ type: 'de', texte: '×3' }, '-80 -80 160 160'],
  tortue: [{ type: 'tortue', cap: 25 }, '-70 -70 140 140'],
  'boucle-while': [{ type: 'fusee', feu: true }, '-170 -150 340 340'],
  listes: [{ type: 'wagon', valeur: 'lion', numero: 0 }],
  fonctions: [{ type: 'machine', nom: 'double' }, '-125 -130 250 230'],
  'grand-jeu': [{ type: 'de', texte: '?' }, '-80 -80 160 160'],
  textes: [{ type: 'lettres', texte: 'abc', actif: 1 }, '-135 -135 270 270'],
  decouper: [{ type: 'lettres', texte: 'abcd', zone: [0, 2] }, '-180 -180 360 360'],
  entiers: [{ type: 'billes', n: 8, paquet: 3 }, '-125 -125 250 250'],
  chiffres: [{ type: 'lettres', texte: '472', actif: 1 }, '-135 -135 270 270'],
  booleens: [{ type: 'interrupteur', nom: 'porte', vrai: true }, '-100 -75 200 200'],
  logique: [{ type: 'coffre' }, '-115 -115 230 230'],
  grilles: [{ type: 'grille', rangs: 3, colonnes: 3, pleines: 5 }, '-160 -160 320 320'],
  hasard: [{ type: 'de', texte: '6' }, '-80 -80 160 160'],
  dictionnaires: [{ type: 'boite', nom: 'potion', valeur: '3' }],
  memoire: [{ type: 'liste', valeurs: ['a', 'b'] }, '-30 -130 260 260'],
  binaire: [{ type: 'ampoules', bits: '101' }, '-175 -175 350 350'],
  fichiers: [{ type: 'fichier', nom: 'notes', lignes: ['Jour 1', 'Jour 2'] }, '-130 -130 260 260'],
  tableau: [{ type: 'fichier', nom: 'scores', lignes: ['Zoé;120', 'Tom;90', 'Lina;75'] }, '-130 -130 260 260'],
  ecran: [{ type: 'toile', formes: [['r', 0, 0, 400, 300, '#7fc9ec'], ['r', 0, 200, 400, 100, '#2fb65d'], ['c', 300, 80, 45, '#ffc42e']] }, '-240 -240 480 480'],
  pixelart: [{ type: 'toile', formes: ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'].flatMap((l, y) => [...l].flatMap((c, x) => (c === '1' ? [['r', 40 + x * 40, 30 + y * 40, 38, 38, '#ff5d4d']] : []))) }, '-240 -240 480 480'],
  clavier: [{ type: 'clavier', active: 'haut' }, '-140 -150 280 280'],
  chrono: [{ type: 'chrono', valeur: '3.2' }, '-130 -140 260 260'],
  son: [{ type: 'musique' }, '-75 -75 150 150'],
  animation: [{ type: 'toile', formes: [['c', 90, 200, 40, '#ffd9d5'], ['c', 180, 110, 40, '#ffa198'], ['c', 280, 190, 45, '#ff5d4d']] }, '-240 -240 480 480'],
  temps: [{ type: 'clavier', active: 'espace' }, '-140 -150 280 280'],
  collisions: [{ type: 'toile', formes: [['c', 160, 150, 70, '#ff5d4d'], ['c', 260, 150, 60, '#ffc42e']] }, '-240 -240 480 480'],
  duel: [{ type: 'toile', formes: [['r', 15, 60, 28, 120, '#14213d'], ['r', 357, 130, 28, 120, '#ff5d4d'], ['c', 220, 130, 24, '#ffc42e']] }, '-240 -240 480 480'],
  ennemis: [{ type: 'toile', formes: [['r', 0, 0, 400, 300, '#14213d'], ['c', 80, 70, 30, '#ff5d4d'], ['c', 210, 130, 30, '#ff5d4d'], ['c', 330, 60, 30, '#ff5d4d'], ['r', 150, 230, 90, 40, '#7df0d2']] }, '-240 -240 480 480'],
  sprites: [{ type: 'toile', formes: ['00111100', '01111110', '11011011', '11111111', '11111111', '11111111', '11111111', '10100101'].flatMap((l, y) => [...l].flatMap((c, x) => (c === '1' ? [['r', 72 + x * 32, 22 + y * 32, 33, 33, '#7a6ff0']] : []))) }, '-240 -240 480 480'],
  defilement: [{ type: 'toile', formes: [['r', 0, 0, 400, 300, '#7fc9ec'], ['r', 0, 220, 400, 80, '#2fb65d'], ['r', 270, 130, 40, 90, '#8a4f22'], ['r', 30, 160, 26, 60, '#8a4f22'], ['c', 150, 170, 34, '#ff5d4d']] }, '-240 -240 480 480'],
  serpent: [{ type: 'toile', formes: [[60, 200], [110, 200], [160, 200], [160, 150], [160, 100], [210, 100]].map(([x, y]) => ['r', x, y, 46, 46, '#2fb65d']).concat([['c', 320, 124, 24, '#ff5d4d']]) }, '-240 -240 480 480'],
  ecrans: [{ type: 'ecran', lignes: ['MON JEU', '', '> Jouer'] }, '-190 -190 380 380'],
  'casse-briques': [{ type: 'toile', formes: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ['r', 10 + (i % 4) * 97, 15 + Math.floor(i / 4) * 47, 90, 40, i % 2 ? '#ffc42e' : '#7a6ff0']).concat([['c', 220, 180, 20, '#ff5d4d'], ['r', 140, 255, 130, 24, '#14213d']]) }, '-240 -240 480 480'],
  labyrinthe: [{ type: 'toile', formes: LABY }, '-240 -240 480 480'],
  'mot-mystere': [{ type: 'lettres', texte: 'r_b' }, '-135 -135 270 270'],
}

// ───────────── Carte ─────────────

const niveauDe = (lecon) => niveaux.findIndex((n) => n.lecons.includes(lecon))
const estOuvert = (n) => demo || ouvert(niveaux, n, progres.reussie)
const pluriel = (n) => `${n} mission${n > 1 ? 's' : ''}`

function suite() {
  for (const lecon of lecons) {
    if (!estOuvert(niveauDe(lecon))) break
    const i = lecon.missions.findIndex((_, i) => !progres.reussie(idMission(lecon, i)))
    if (i >= 0) return { lecon, etape: progres.vue(lecon.id) ? i + 1 : 0 }
  }
  return null
}

function carte(choisi) {
  changerVue()
  const total = lecons.length * 3
  const faites = niveaux.reduce((n, niveau) => n + reussiesDans(niveau, progres.reussie), 0)
  const prochaine = suite()
  const actuel = choisi ?? (prochaine ? niveauDe(prochaine.lecon) : 0)
  const visibles = niveaux[actuel].lecons
  const accessible = estOuvert(actuel) && visibles.length > 0
  const colonnes = 3
  const place = (i) => {
    const rang = Math.floor(i / colonnes)
    const c = i % colonnes
    return [((rang % 2 ? colonnes - 1 - c : c) + 0.5) / colonnes, rang]
  }
  const rangs = Math.ceil((visibles.length + 1) / colonnes)
  const points = [...visibles, null].map((_, i) => { const [x, r] = place(i); return `${x * 100},${(r + 0.36) * 100}` })
  const vue = el(`
    <main class="carte">
      <section class="accueil">
        <div class="heros">${vignette({ type: 'robot', bras: true, joie: true }, '-100 -140 200 260')}</div>
        <h1>Pixel Python</h1>
        ${demo ? '<p class="demo">Mode démonstration</p>' : ''}
        <p>${faites === 0 ? 'Bonjour ! Je suis Pixel. Apprends-moi à faire des choses en m’écrivant des programmes.' : faites === total ? 'Tu as réussi toutes les missions. Invente maintenant tes propres programmes !' : 'Content de te revoir ! On continue\u00a0?'}</p>
        <button class="gros" data-aller>${faites === total ? 'Ouvrir le bac à sable' : faites === 0 && prochaine.etape === 0 ? 'Commencer' : 'Continuer'}</button>
        <div class="jauge" role="img" aria-label="${faites} missions réussies sur ${total}"><i style="width:${(faites / total) * 100}%"></i></div>
        <p class="compte">${faites} mission${faites > 1 ? 's' : ''} sur ${total}</p>
        ${carnet.total.idee ? '<button class="idee-accueil" data-idee><b>À essayer</b><span></span></button>' : ''}
        <button data-quitter>Quitter</button>
        <button class="discret" data-licences>Licences</button>
      </section>
      <div class="monde">
        <nav class="langages" aria-label="Langages"></nav>
        <nav class="niveaux" aria-label="Niveaux"></nav>
        ${accessible
          ? `<nav class="parcours" style="--rangs:${rangs}" aria-label="Leçons">
        <svg class="chemin" viewBox="0 0 100 ${rangs * 100}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points.join(' ')}"/></svg>
      </nav>`
          : portail(actuel)}
      </div>
    </main>`)
  for (const l of Object.values(LANGAGES)) {
    const libre = langageOuvert(l)
    const b = el(`<button aria-pressed="${l === langue}" class="${libre ? '' : 'verrouille'}">${libre ? '' : CADENAS}${l.nom}</button>`)
    b.onclick = () => {
      if (!libre) {
        const reste = l.requis - reussiesDans(LANGAGES.python.niveaux[0], progres.reussie)
        vue.querySelector('.langages p')?.remove()
        return b.after(el(`<p role="status">Réussis encore <b>${pluriel(reste)}</b> du niveau 1 de Python pour l’ouvrir.</p>`))
      }
      if (l === langue) return
      progres.choisirLangage(l.id)
      choisirLangage(l.id)
      carte()
      document.querySelector('.langages [aria-pressed="true"]').focus()
    }
    vue.querySelector('.langages').append(b)
  }
  niveaux.forEach((niveau, n) => {
    const total = niveau.lecons.length * 3
    const libre = estOuvert(n)
    const b = el(`<button ${n === actuel ? 'aria-current="true"' : ''} class="${libre ? '' : 'verrouille'}">${libre ? '' : CADENAS}<b>Niveau ${n + 1}</b>
      <small>${!libre ? 'verrouillé' : total ? `${reussiesDans(niveau, progres.reussie)} / ${total}` : 'en préparation'}</small></button>`)
    b.onclick = () => carte(n)
    vue.querySelector('.niveaux').append(b)
  })
  vue.querySelector('[data-quitter]').onclick = auRevoir
  vue.querySelector('[data-licences]').onclick = licences
  const idee = vue.querySelector('[data-idee]')
  if (idee) {
    idee.querySelector('span').innerHTML = carnet.total.idee
    idee.onclick = () => ouvrirLecon(null, 1)
  }
  vue.querySelector('[data-aller]').onclick = () => (prochaine ? ouvrirLecon(prochaine.lecon, prochaine.etape) : ouvrirLecon(null, 1))
  app.replaceChildren(vue)
  if (!accessible) return
  const nav = vue.querySelector('.parcours')
  visibles.forEach((lecon, i) => {
    const [x, r] = place(i)
    const etoiles = lecon.missions.map((_, m) => progres.reussie(idMission(lecon, m)))
    const arret = el(`
      <button class="arret ${prochaine?.lecon === lecon ? 'ici' : ''} ${etoiles.every(Boolean) ? 'fini' : ''}" style="left:${x * 100}%;top:${(r / rangs) * 100}%">
        <span class="rond">${vignette(...VIGNETTES[lecon.id])}</span>
        <b>${lecons.indexOf(lecon) + 1}. ${lecon.titre}</b><small>${lecon.resume}</small>
        <span class="etoiles" role="img" aria-label="${etoiles.filter(Boolean).length} missions sur 3">${etoiles.map(etoile).join('')}</span>
      </button>`)
    arret.onclick = () => ouvrirLecon(lecon, 0)
    nav.append(arret)
  })
  const [x, r] = place(visibles.length)
  const bac = el(`
    <button class="arret bac" style="left:${x * 100}%;top:${(r / rangs) * 100}%">
      <span class="rond">${vignette({ type: 'robot', joie: true }, '-120 -145 240 270')}</span>
      <b>Le bac à sable</b><small>Programme ce que tu veux</small>
    </button>`)
  bac.onclick = () => ouvrirLecon(null, 1)
  nav.append(bac)
}

const CADENAS = '<svg class="cadenas" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V7a5 5 0 0 1 10 0v4" fill="none"/><rect x="4" y="11" width="16" height="11" rx="3"/></svg>'

// Ce qu'on voit à la place des leçons quand un niveau est verrouillé ou encore vide.
function portail(n) {
  if (estOuvert(n))
    return `<section class="portail">${vignette({ type: 'robot', bras: true, joie: true }, '-100 -140 200 260')}
      <h2>Niveau ${n + 1}${demo ? '' : ' débloqué !'}</h2><p>${demo ? '' : 'Bravo ! '}Ses missions sont encore en préparation.</p></section>`
  if (!estOuvert(n - 1))
    return `<section class="portail">${CADENAS}<h2>Niveau ${n + 1}</h2><p>Débloque d’abord le niveau ${n}.</p></section>`
  const { requis } = niveaux[n]
  const reste = manque(niveaux, n, progres.reussie)
  return `<section class="portail">${CADENAS}<h2>Niveau ${n + 1}</h2>
    <p>Réussis encore <b>${pluriel(reste)}</b> du niveau ${n} pour l’ouvrir.</p>
    <div class="jauge" role="img" aria-label="${requis - reste} sur ${requis}"><i style="width:${((requis - reste) / requis) * 100}%"></i></div>
    <p>${requis - reste} sur ${requis}</p></section>`
}

const etoile = (pleine) => `<svg class="etoile ${pleine ? 'pleine' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>`

// ───────────── Leçon : barre de gauche commune ─────────────

function changerVue() {
  quitterVue()
  quitterVue = () => {}
  moteur.arreter()
}

function ouvrirLecon(lecon, etape) {
  changerVue()
  const vue = el(`
    <div class="atelier">
      <nav class="barre" aria-label="Étapes de la leçon">
        <button data-carte title="Retour à la carte"><svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/></svg><span>Carte</span></button>
      </nav>
      <div class="contenu"></div>
      <footer class="statut"><span data-python></span><span>${lecon ? `Leçon ${lecons.indexOf(lecon) + 1} : ${lecon.titre}` : 'Bac à sable'}</span></footer>
    </div>`)
  const barre = vue.querySelector('.barre')
  barre.querySelector('[data-carte]').onclick = () => carte(lecon ? niveauDe(lecon) : undefined)
  if (lecon) {
    const anim = el(`<button ${etape === 0 ? 'aria-current="step"' : ''}><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg><span>Animation</span></button>`)
    anim.onclick = () => ouvrirLecon(lecon, 0)
    barre.append(anim)
    lecon.missions.forEach((m, i) => {
      const b = el(`<button ${etape === i + 1 ? 'aria-current="step"' : ''} title="${m.titre}">${etoile(progres.reussie(idMission(lecon, i)))}<span>Mission ${i + 1}</span></button>`)
      b.onclick = () => ouvrirLecon(lecon, i + 1)
      barre.append(b)
    })
  }
  const sortie = el('<button class="sortir" data-quitter title="Quitter l’application"><svg viewBox="0 0 24 24"><path d="M4 3h10v4h-2V5H6v14h6v-2h2v4H4zM15 7l5 5-5 5v-4H9v-2h6z"/></svg><span>Quitter</span></button>')
  sortie.onclick = auRevoir
  barre.append(sortie)
  app.replaceChildren(vue)
  afficherStatut()
  const contenu = vue.querySelector('.contenu')
  if (etape === 0) decouvrir(contenu, lecon)
  else programmer(contenu, lecon, etape - 1)
}

function afficherStatut() {
  const s = document.querySelector('[data-python]')
  if (s) s.textContent = langue.nom + { prepare: ' se prépare…', pret: ' est prêt', panne: ' n’a pas pu démarrer' }[outils[langue.id].etat]
}

// ───────────── Animation ─────────────

function colorer(ligne) {
  return ligne.replace(
    new RegExp(String.raw`("[^"]*")|\b(${langue.motsCles})\b|\b(\d+)\b|([&<>])|([^"&<>\w]+|\w+)`, 'g'),
    (_, t, m, n, s, r) => (t ? `<i class="t">${brut(t)}</i>` : m ? `<i class="m">${m}</i>` : n ? `<i class="n">${n}</i>` : brut(s ?? r)),
  )
}

function decouvrir(contenu, lecon) {
  const { etapes } = lecon
  let n = 0
  const vue = el(`
    <section class="decouvrir">
      <header><h1>${lecon.titre}</h1><p>${lecon.resume}</p></header>
      <div class="scene"></div>
      <div class="cadre-exemple" style="--signes:${Math.max(...lecon.code.split('\n').map((l) => l.length))}"><pre class="exemple" aria-label="Programme d’exemple">${lecon.code.split('\n').map((l) => `<span>${colorer(l) || ' '}</span>`).join('')}</pre></div>
      <div class="recit"><p aria-live="polite"></p></div>
      <div class="commandes">
        <button data-avant>Retour</button>
        <span class="etape"></span>
        <button class="gros" data-apres></button>
      </div>
    </section>`)
  contenu.append(vue)
  const scene = new Scene(vue.querySelector('.scene'))
  const lignes = vue.querySelectorAll('.exemple span')
  const avant = vue.querySelector('[data-avant]')
  const apres = vue.querySelector('[data-apres]')
  const montrer = () => {
    const e = etapes[n]
    scene.montrer(etapes, n)
    vue.querySelector('.recit p').innerHTML = e.texte
    lignes.forEach((l, i) => l.classList.toggle('active', i + 1 === e.ligne))
    vue.querySelector('.etape').textContent = `${n + 1} / ${etapes.length}`
    avant.disabled = n === 0
    apres.textContent = n === etapes.length - 1 ? 'À toi de jouer !' : 'Suivant'
    if (n === etapes.length - 1) {
      progres.marquerVue(lecon.id)
      carnet.regarder(lecon.id)
    }
  }
  const bouger = (d) => {
    if (n + d < 0) return
    if (n + d >= etapes.length) return ouvrirLecon(lecon, 1)
    n += d
    montrer()
  }
  avant.onclick = () => bouger(-1)
  apres.onclick = () => bouger(1)
  const touches = (e) => {
    if (e.key === 'ArrowRight' && n < etapes.length - 1) bouger(1)
    if (e.key === 'ArrowLeft') bouger(-1)
  }
  addEventListener('keydown', touches)
  quitterVue = () => removeEventListener('keydown', touches)
  montrer()
  apres.focus({ preventScroll: true })
}

// ───────────── Programmation ─────────────

function programmer(contenu, lecon, i) {
  const mission = lecon?.missions[i]
  const id = lecon ? idMission(lecon, i) : langue.bac.id
  const depart = mission?.depart ?? langue.bac.depart
  // À droite de l'éditeur : dessin de la tortue, écran de pixel ou fichiers, selon la mission.
  const annexes = [mission?.tortue && 'avec-dessin', mission?.ecran && 'avec-ecran', mission?.fichiers && 'avec-fichiers']
    .filter(Boolean).join(' ')
  // Certains fichiers sont fournis avec la mission ; ceux de l'enfant ne sont jamais écrasés.
  if (mission?.fichiers) progres.garderFichiers({ ...mission.fichiers, ...progres.fichiers() })
  let indices = 0
  let rates = 0

  const vue = el(`
    <section class="programmer ${annexes}">
      <aside class="consigne">
        ${mission
          ? `<h1>${mission.titre}</h1><div class="texte">${mission.consigne}</div>`
          : '<h1>Le bac à sable</h1><div class="texte">Pas de mission ici : essaie, casse, recommence ! ' + langue.bac.texte + '</div>' + (carnet.total.idee ? `<div class="idee"><b>À essayer</b><p>${carnet.total.idee}</p></div>` : '')}
        <div class="avis" aria-live="polite"></div>
        <ol class="indices"></ol>
        ${mission ? '<button data-indice></button>' : ''}
      </aside>
      <div class="editeur">
        <div class="onglets"><span class="onglet">${mission ? 'mission' : 'bac_a_sable'}.${langue.extension}</span>
          <button data-recommencer title="Remet le programme du début (Ctrl+Z pour annuler)">Recommencer</button>
          <button data-lancer title="Ctrl+Entrée ou F5"></button>
          ${mission ? '<button class="verifier" data-verifier>Vérifier</button>' : ''}
        </div>
        <div class="monaco"></div>
      </div>
      <div class="annexe">
        <canvas class="tortue" role="img" aria-label="Dessin de la tortue"></canvas>
        <div class="ecran"><canvas tabindex="0" aria-label="Écran du programme. Il reçoit les touches du clavier."></canvas><p>Clique sur l’écran pour utiliser le clavier.</p></div>
        <div class="fichiers"><h2>Mes fichiers</h2><div></div></div>
      </div>
      <div class="terminal"><h2>Terminal</h2><div class="sortie" tabindex="0"></div></div>
    </section>`)
  contenu.append(vue)
  const $ = (s) => vue.querySelector(s)
  const sortie = $('.sortie')
  const avis = $('.avis')
  const dessin = new Dessin($('.tortue'))
  const ecran = new Ecran($('.ecran canvas'), {
    repondre: (nom) => moteur.repondre(nom),
    tenir: (nom, enfoncee) => moteur.tenir(nom, enfoncee),
  })

  let attente
  const editeur = creerEditeur($('.monaco'), {
    langue,
    code: progres.code(id) ?? depart,
    surChangement(code) {
      clearTimeout(attente)
      attente = setTimeout(() => progres.garderCode(id, code), 300)
    },
    surLancer: () => lancer(),
  })

  // Terminal
  const ecrire = (texte, classe = '') => {
    const fin = sortie.lastElementChild
    if (fin?.tagName === 'SPAN' && fin.className === classe) fin.textContent += texte
    else sortie.append(Object.assign(document.createElement('span'), { className: classe, textContent: texte }))
    sortie.scrollTop = sortie.scrollHeight
  }
  const note = (texte) => {
    sortie.append(Object.assign(document.createElement('div'), { className: 'note', textContent: texte }))
    sortie.scrollTop = sortie.scrollHeight
  }
  const montrerErreur = (e) => {
    const bloc = el('<div class="erreur"><b></b><p></p><code></code></div>')
    bloc.children[0].textContent = e.ligne ? `Oups, à la ligne ${e.ligne}` : 'Oups'
    bloc.children[1].textContent = e.explication
    if (e.type) bloc.children[2].textContent = `${e.type}: ${e.message}`
    else bloc.children[2].remove()
    sortie.append(bloc)
    sortie.scrollTop = sortie.scrollHeight
    editeur.montrerErreur(e)
  }

  // Messages du programme
  const surTexte = ({ detail }) => ecrire(detail.texte)
  const surDessins = ({ detail }) => {
    vue.classList.add('avec-dessin')
    dessin.ajouter(detail.dessins)
  }
  const surQuestion = () => {
    const champ = el('<input class="reponse" aria-label="Ta réponse" autocomplete="off" spellcheck="false" maxlength="1000">')
    sortie.append(champ)
    champ.focus()
    champ.onkeydown = (e) => {
      if (e.key !== 'Enter' || e.isComposing) return
      const { value } = champ
      champ.remove()
      ecrire(value + '\n', 'saisie')
      moteur.repondre(value)
    }
  }
  let aJoue = false // un programme qui joue un son a bien fait quelque chose
  const surFormes = ({ detail }) => {
    if (detail.formes.some((a) => a.t === 'note')) aJoue = true
    if (detail.formes.some((a) => a.t !== 'note')) vue.classList.add('avec-ecran')
    ecran.dessiner(detail.formes)
  }
  const surTouche = () => {
    vue.classList.add('avec-ecran')
    ecran.attendreTouche()
  }
  const surClavier = () => {
    vue.classList.add('avec-ecran')
    ecran.prendreClavier()
  }
  const surFichiers = ({ detail }) => {
    progres.garderFichiers(detail.fichiers)
    montrerFichiers()
  }
  let ouvertFichier = null
  function montrerFichiers() {
    const noms = Object.keys(progres.fichiers())
    const zone = $('.fichiers > div')
    if (!mission && langue.ecran && noms.length) vue.classList.add('avec-fichiers')
    zone.replaceChildren(...noms.map((nom) => {
      const d = el('<details><summary></summary><pre></pre><button>Supprimer</button></details>')
      d.querySelector('summary').textContent = nom
      d.querySelector('pre').textContent = progres.fichiers()[nom] || '(vide)'
      d.open = noms.length === 1 || nom === ouvertFichier
      d.ontoggle = () => { if (d.open) ouvertFichier = nom }
      const b = d.querySelector('button')
      b.onclick = () => {
        if (!b.dataset.sur) {
          b.dataset.sur = '1'
          b.textContent = 'Vraiment supprimer ?'
          return
        }
        const { [nom]: _, ...reste } = progres.fichiers()
        progres.garderFichiers(reste)
        montrerFichiers()
      }
      return d
    }))
    if (!noms.length) zone.append(el('<p>Aucun fichier pour l’instant.</p>'))
  }
  montrerFichiers()
  moteur.addEventListener('formes', surFormes)
  moteur.addEventListener('touche', surTouche)
  moteur.addEventListener('clavier', surClavier)
  moteur.addEventListener('fichiers', surFichiers)
  moteur.addEventListener('texte', surTexte)
  moteur.addEventListener('dessins', surDessins)
  moteur.addEventListener('question', surQuestion)

  const occuper = (oui) => {
    $('[data-lancer]').textContent = oui ? 'Stop' : 'Lancer'
    $('[data-lancer]').classList.toggle('stop', oui)
    if (mission) $('[data-verifier]').disabled = oui
  }
  const preparer = () => {
    aJoue = false
    sortie.replaceChildren()
    avis.replaceChildren()
    dessin.effacer()
    ecran.effacer()
    occuper(true)
    if (outils[langue.id].etat === 'prepare') note(`${langue.nom} se prépare, ça arrive…`)
  }
  const inscrire = (code, r) => {
    if (r.panne) return
    const issue = r.erreur || r.tropLong || r.plantage ? 'surprise' : r.arrete ? 'arret' : 'marche'
    carnet.noter({ id, code, depart, issue, libre: !mission })
    progres.garder()
  }
  const probleme = (r) => {
    sortie.querySelector('.reponse')?.remove()
    if (r.arrete || r.tropLong || r.panne || r.plantage) ecran.taire()
    if (r.arrete) note('Programme arrêté.')
    else if (r.tropLong) note('Ton programme tourne sans s’arrêter. Vérifie que ta boucle a une fin.')
    else if (r.plantage) note(`Ton programme a pris trop de place ou est allé trop loin, et ${langue.nom} s’est arrêté. J’en prépare un neuf : corrige ton programme et réessaie.`)
    else if (r.panne) note(`${langue.nom} a eu un problème : ${r.panne}. Ferme l’application et relance-la.`)
    else return false
    return true
  }

  async function lancer() {
    if (moteur.occupe) return moteur.arreter()
    preparer()
    // Un jeu reçoit le clavier tout de suite, sans perdre le premier appui.
    if (langue.ecran && /\b(appuyee|touche)\(/.test(editeur.code())) surClavier()
    const code = editeur.code()
    const r = await moteur.lancer(code, progres.fichiers())
    inscrire(code, r)
    if (!vue.isConnected) return false
    occuper(false)
    if (probleme(r)) return false
    if (r.trop_gros) note('Tes fichiers sont devenus trop gros : ils n’ont pas été gardés.')
    if (r.erreur) montrerErreur(r.erreur)
    else if (!sortie.querySelector('span') && !aJoue && !/avec-/.test(vue.className)) note('Le programme est fini, mais il n’a rien affiché.')
    else note('Programme terminé.')
    return !r.erreur
  }

  async function verifier() {
    if (moteur.occupe) return
    const code = editeur.code()
    // Avec la tortue, on regarde d'abord le dessin se faire.
    if (mission.tortue) {
      if (!(await lancer())) {
        if (vue.isConnected && !moteur.occupe && sortie.querySelector('.erreur')) rater('Ton programme s’est arrêté à cause d’une erreur. Lis le message dans le terminal.')
        return
      }
      $('[data-verifier]').disabled = true
      await dessin.fini()
      if (!vue.isConnected || moteur.occupe) return
      occuper(true)
    } else preparer()
    const r = await moteur.verifier(code, mission.controle)
    inscrire(code, r)
    if (!vue.isConnected) return
    occuper(false)
    if (probleme(r)) return r.tropLong && rater('Ton programme ne s’arrête jamais. Regarde ta boucle.')
    if (mission.ecran && r.image.length) ecran.dessiner(r.image)
    if (r.sortie && !mission.tortue) {
      note('Voici ce que j’ai vu en essayant ton programme :')
      ecrire(r.sortie)
    }
    if (r.erreur) montrerErreur(r.erreur)
    if (r.ok) reussir()
    else rater(r.erreur ? r.message + ' Lis l’explication dans le terminal.' : r.message)
  }

  function rater(message) {
    rates++
    avis.replaceChildren(el(`<div class="bulle rate">${vignette({ type: 'robot' }, '-85 -130 170 140')}<p></p></div>`))
    avis.querySelector('p').textContent = message
    majIndice()
  }

  function reussir() {
    const premiere = !progres.reussie(id)
    const avant = nombreOuverts(niveaux, progres.reussie)
    progres.marquerReussie(id)
    const ouverts = nombreOuverts(niveaux, progres.reussie)
    document.querySelectorAll('.barre button')[i + 2].querySelector('.etoile').classList.add('pleine')
    const derniere = i === lecon.missions.length - 1
    const apres = lecons[lecons.indexOf(lecon) + 1]
    const suivante = apres && estOuvert(niveauDe(apres)) ? apres : null
    const bravo = ['Bravo, mission réussie !', 'Super, ça marche !', 'Excellent, tu as tout bon !'][i % 3]
    avis.replaceChildren(el(`
      <div class="bulle gagne">${vignette({ type: 'robot', bras: true, joie: true }, '-90 -130 180 140')}<p>${bravo}</p>
      <button class="gros">${!derniere ? 'Mission suivante' : suivante ? 'Leçon suivante' : 'Retour à la carte'}</button></div>`))
    if (ouverts > avant) avis.querySelector('p').textContent += ` Tu as débloqué le niveau ${ouverts} !`
    const b = avis.querySelector('button')
    b.onclick = () => (!derniere ? ouvrirLecon(lecon, i + 2) : suivante ? ouvrirLecon(suivante, 0) : carte())
    b.focus()
    if (premiere) confettis()
  }

  // Indices d'abord ; la solution seulement après tous les indices et trois essais.
  const bouton = $('[data-indice]')
  function majIndice() {
    if (!bouton) return
    const reste = mission.indices.length - indices
    bouton.hidden = reste <= 0 && (rates < 3 || indices > mission.indices.length)
    bouton.textContent = reste > 0 ? (indices ? 'Encore un indice' : 'Un indice ?') : 'Voir une solution'
  }
  if (bouton)
    bouton.onclick = () => {
      const li = el('<li></li>')
      if (indices < mission.indices.length) li.innerHTML = mission.indices[indices]
      else li.innerHTML = `Voici une solution. Lis-la bien, puis écris-la toi-même :<pre>${brut(mission.solution)}</pre>`
      indices++
      $('.indices').append(li)
      li.scrollIntoView({ block: 'nearest' })
      majIndice()
    }
  majIndice()

  $('[data-lancer]').onclick = lancer
  if (mission) $('[data-verifier]').onclick = verifier
  $('[data-recommencer]').onclick = () => editeur.remplacer(depart)
  occuper(false)
  note('Écris ton programme, puis clique sur « Lancer ».')
  editeur.focus()

  quitterVue = () => {
    clearTimeout(attente)
    if (editeur.code() !== (progres.code(id) ?? depart)) progres.garderCode(id, editeur.code())
    moteur.removeEventListener('formes', surFormes)
    moteur.removeEventListener('touche', surTouche)
    moteur.removeEventListener('clavier', surClavier)
    moteur.removeEventListener('fichiers', surFichiers)
    moteur.removeEventListener('texte', surTexte)
    moteur.removeEventListener('dessins', surDessins)
    moteur.removeEventListener('question', surQuestion)
    dessin.effacer()
    ecran.fermer()
    editeur.fermer()
  }
}

// ───────────── Licences des composants (pour les adultes) ─────────────

async function licences() {
  changerVue()
  const vue = el(`
    <main class="licences">
      <header><h1>Licences</h1><button data-carte>Retour à la carte</button></header>
      <p>Pixel Python est dans le domaine public (CC0 1.0). Il utilise des composants qui gardent leur propre licence.</p>
      <pre tabindex="0"></pre>
    </main>`)
  vue.querySelector('[data-carte]').onclick = () => carte()
  app.replaceChildren(vue)
  vue.querySelector('pre').textContent = await (await fetch('./LICENCES-TIERCES.txt')).text()
}

// ───────────── Au revoir : le carnet d'exploration ─────────────

function auRevoir() {
  changerVue()
  const { jour, total } = carnet
  const s = (n) => (n > 1 ? 's' : '')
  if (!total.idee || total.ideeEssayee) carnet.proposer()
  progres.garder()
  const faits = [
    [jour.idees, `idée${s(jour.idees)} testée${s(jour.idees)}`, 'Changer un programme pour voir ce qui se passe, c’est explorer.'],
    [jour.surprises, `surprise${s(jour.surprises)}`, 'Une erreur, c’est l’ordinateur qui t’apprend quelque chose.'],
    [jour.rebonds, `rebond${s(jour.rebonds)}`, 'Après une surprise, tu as cherché, et ça a marché.'],
    [jour.animations.length, `animation${s(jour.animations.length)} regardée${s(jour.animations.length)}`, 'Autant d’idées pour tes prochains programmes.'],
  ].filter(([n]) => n)
  const { nom, pourquoi } = carnet.pouvoir()
  const faites = lecons.flatMap((l) => l.missions.map((_, i) => idMission(l, i))).filter(progres.reussie)
  const reussies = faites.length
  const tentees = new Set([...Object.keys(total.tentees), ...faites]).size
  const mots = langue.mots.filter(([m]) => total.mots[m])
  const vues = lecons.filter((l) => progres.vue(l.id)).length
  const bilan = [
    [total.idees, `idée${s(total.idees)} testée${s(total.idees)}`],
    [tentees, `mission${s(tentees)} tentée${s(tentees)}${reussies ? ` (dont ${reussies} réussie${s(reussies)})` : ''}`],
    [total.rebonds, `rebond${s(total.rebonds)}`],
    [vues, `animation${s(vues)} regardée${s(vues)}`],
  ].filter(([n]) => n).map(([n, quoi]) => `${n} ${quoi}`)
  const vue = el(`
    <main class="carte aurevoir">
      <section class="accueil">
        <div class="heros">${vignette({ type: 'robot', bras: true, joie: true }, '-100 -140 200 260')}</div>
        <h1>À bientôt !</h1>
        <p>${nom ? `Ton super-pouvoir du jour : <b>${nom}</b>. ${pourquoi}` : pourquoi}</p>
        <button class="gros" data-fermer>Fermer l’application</button>
        <button data-rester>Je reste encore un peu</button>
      </section>
      <section class="carnet">
        <h2>Ton carnet d’exploration</h2>
        ${faits.length ? `<ul class="faits">${faits.map(([n, quoi, texte]) => `<li><b>${n}</b><div><strong>${quoi}</strong><p>${texte}</p></div></li>`).join('')}</ul>` : ''}
        <div class="collection">
          <h3>${mots.length ? `Ta collection : ${mots.length} mot${s(mots.length)} de ${langue.nom}` : `Ta collection de mots ${langue.nom}`}</h3>
          ${mots.length
            ? `<p class="mots">${mots.map(([m, , aide]) => `<span class="${jour.nouveaux.includes(m) ? 'nouveau' : ''}" title="${aide.replaceAll('"', '&quot;')}">${m}</span>`).join('')}</p>
              ${jour.nouveaux.length ? `<small>En jaune : ${jour.nouveaux.length === 1 ? 'le mot découvert' : `les ${jour.nouveaux.length} mots découverts`} aujourd’hui.</small>` : ''}`
            : '<p>Chaque mot que tu utiliseras dans un programme viendra se ranger ici.</p>'}
        </div>
        <div class="idee"><b>La prochaine fois, et si…</b><p></p>
          <div><button data-essayer>J’essaie maintenant</button><button data-autre>Une autre idée</button></div></div>
        ${bilan.length ? `<p class="bilan">Depuis le début : ${bilan.join(', ')}.</p>` : ''}
      </section>
    </main>`)
  const montrerIdee = () => { vue.querySelector('.idee p').innerHTML = total.idee }
  montrerIdee()
  vue.querySelector('[data-fermer]').onclick = () => window.close()
  vue.querySelector('[data-rester]').onclick = () => carte()
  vue.querySelector('[data-essayer]').onclick = () => ouvrirLecon(null, 1)
  vue.querySelector('[data-autre]').onclick = () => { carnet.proposer(); progres.garder(); montrerIdee() }
  app.replaceChildren(vue)
  vue.querySelector('[data-fermer]').focus({ preventScroll: true })
}

function confettis() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const pluie = el('<div class="confettis" aria-hidden="true"></div>')
  const couleurs = ['#ff5d4d', '#ffc42e', '#0fa3a3', '#7a6ff0', '#2fb65d']
  for (let k = 0; k < 70; k++) {
    const c = document.createElement('i')
    c.style.cssText = `left:${Math.random() * 100}%;background:${couleurs[k % 5]};animation-delay:${Math.random() * 0.5}s;animation-duration:${1.6 + Math.random()}s`
    pluie.append(c)
  }
  document.body.append(pluie)
  setTimeout(() => pluie.remove(), 3400)
}

// La dernière frappe est enregistrée même si on ferme la fenêtre aussitôt.
addEventListener('pagehide', () => quitterVue())
choisirLangage(LANGAGES[progres.langage()] && langageOuvert(LANGAGES[progres.langage()]) ? progres.langage() : 'python')
carte()
