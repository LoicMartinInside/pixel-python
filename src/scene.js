// Scènes animées. Une étape décrit seulement ce qui change ; l'état complet est recalculé,
// ce qui permet d'avancer et de reculer librement.
const NS = 'http://www.w3.org/2000/svg'
const ENCRE = '#14213d'
const echapper = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const trait = `stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`
const texte = (t, x, y, taille, couleur = ENCRE, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${taille}" fill="${couleur}" text-anchor="middle" dominant-baseline="central" class="mono" ${extra}>${echapper(t)}</text>`

const COULEURS = { texte: '#8fe3c8', nombre: '#ffc42e', signe: '#ffffff' }

export const ACTEURS = {
  robot: ({ bras, joie }) => `
    <g class="${joie ? 'saute' : 'respire'}">
      <path d="M0-92v-18" ${trait}/><circle cy="-116" r="8" fill="#ff5d4d" ${trait}/>
      <path d="M-52 30 L-78 ${bras ? -28 : 66}" stroke-width="12" ${trait}/><path d="M52 30 L78 ${bras || joie ? -28 : 66}" stroke-width="12" ${trait}/>
      <path d="M-24 84v22M24 84v22" stroke-width="12" ${trait}/>
      <rect x="-50" y="8" width="100" height="78" rx="18" fill="#ff5d4d" ${trait}/>
      <rect x="-64" y="-92" width="128" height="94" rx="28" fill="#fff" ${trait}/>
      <rect x="-48" y="-74" width="96" height="58" rx="16" fill="${ENCRE}"/>
      <g class="yeux"><circle cx="-20" cy="-50" r="8" fill="#7df0d2"/><circle cx="20" cy="-50" r="8" fill="#7df0d2"/></g>
      <path d="M-12-30q12 ${joie ? 14 : 7} 24 0" fill="none" stroke="#7df0d2" stroke-width="4" stroke-linecap="round"/>
      <circle cy="46" r="14" fill="#ffc42e" ${trait}/>
    </g>`,
  enfant: () => `
    <g class="respire">
      <path d="M-58 104q0-84 58-84t58 84z" fill="#0fa3a3" ${trait}/>
      <circle cy="-26" r="50" fill="#e0a878" ${trait}/>
      <path d="M-52-30q-4-58 52-58t52 58q-24-4-36-26-24 26-68 26z" fill="#4a2c20" ${trait}/>
      <circle cx="-17" cy="-20" r="5" fill="${ENCRE}"/><circle cx="17" cy="-20" r="5" fill="${ENCRE}"/>
      <path d="M-12 0q12 12 24 0" fill="none" ${trait}/>
    </g>`,
  ecran: ({ lignes = [], mini }) => {
    const [l, h] = mini ? [216, 150] : [300, 200]
    const pas = mini ? 27 : 34
    return `
      <path d="M-26 ${h / 2}h52l10 26h-72z" fill="#9fb4c4" ${trait}/>
      <rect x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="16" fill="${ENCRE}" ${trait}/>
      <rect x="${-l / 2 + 10}" y="${-h / 2 + 10}" width="${l - 20}" height="${h - 20}" rx="8" fill="#1f3157"/>
      ${lignes.map((t, i) => `<text class="mono" x="${-l / 2 + 24}" y="${-h / 2 + 32 + i * pas}" font-size="${mini ? 19 : 23}" fill="#fff" dominant-baseline="central">${echapper(t)}</text>`).join('')}`
  },
  boite: ({ nom, valeur, mini }) => `
    <g ${mini ? 'transform="scale(.7)"' : ''}>
      <path d="M-70-52l-24-24M70-52l24-24" stroke-width="10" ${trait}/>
      <rect x="-72" y="-54" width="144" height="116" rx="8" fill="#e9a15b" ${trait}/>
      <rect x="-60" y="-44" width="120" height="58" rx="6" fill="#8a4f22"/>
      <rect x="-60" y="24" width="120" height="28" rx="5" fill="#fff" stroke-width="3" ${trait}/>
      ${texte(nom, 0, 39, Math.min(20, 190 / nom.length))}
      ${valeur ? `<g transform="translate(0 -17) scale(.78)">${ACTEURS.jeton({ texte: valeur, genre: 'nombre' })}</g>` : ''}
    </g>`,
  jeton: ({ texte: t, genre = 'signe', petit, efface }) => {
    const l = Math.max(56, String(t).length * 15.6 + 30)
    return `<g class="taille" style="transform:scale(${petit ? 0.78 : 1});opacity:${efface ? 0 : 1}">
      <rect x="${-l / 2}" y="-26" width="${l}" height="52" rx="${genre === 'texte' ? 10 : 26}" fill="${COULEURS[genre]}" ${trait}/>${texte(t, 0, 2, 26)}</g>`
  },
  machine: ({ nom, marche }) => `
    <g class="${marche ? 'tremble' : ''}">
      <path d="M-52-112h104l-26 44h-52z" fill="#9fb4c4" ${trait}/>
      <rect x="-80" y="-68" width="160" height="136" rx="18" fill="#7a6ff0" ${trait}/>
      <rect x="70" y="-24" width="34" height="48" rx="6" fill="#9fb4c4" ${trait}/>
      <rect x="-58" y="-48" width="116" height="64" rx="10" fill="${ENCRE}"/>
      <rect x="-58" y="28" width="116" height="28" rx="6" fill="#fff" stroke-width="3" ${trait}/>${texte(nom, 0, 43, 20)}
    </g>`,
  route: ({ choix }) => {
    const voie = (d, pale) => `<path d="${d}" fill="none" stroke="${pale ? '#9cc3d2' : ENCRE}" stroke-width="56" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="16 16"/>`
    return `${[['oui', 'M-65 52Q20 52 60-14T190-60H330'], ['non', 'M-65 52Q20 52 60 108T190 172H330']]
        .sort(([a]) => (a === choix ? 1 : -1)).map(([nom, d]) => voie(d, choix && nom !== choix)).join('')}${voie('M-350 52H-65')}
      <rect x="28" y="-108" width="64" height="36" rx="18" fill="#2fb65d" ${trait}/>${texte('oui', 60, -89, 20, '#fff')}
      <rect x="28" y="172" width="64" height="36" rx="18" fill="#ff5d4d" ${trait}/>${texte('non', 60, 191, 20, '#fff')}`
  },
  pluie: () => `<path class="gouttes" d="M-28 34l-6 20M0 34l-6 20M28 34l-6 20" stroke="#2b7de0" ${trait}/><path d="M-48 24a22 22 0 0 1 4-44 34 34 0 0 1 64-6 25 25 0 0 1 26 50z" fill="#fff" ${trait}/>`,
  soleil: () => `<g class="tourne-lent"><path d="M0-52v-12M0 52v12M-52 0h-12M52 0h12M-37-37l-9-9M37 37l9 9M-37 37l-9 9M37-37l9-9" ${trait}/></g><circle r="34" fill="#ffc42e" ${trait}/>`,
  parapluie: () => `<path d="M0-40v84q0 14 14 14t14-14" fill="none" ${trait}/><path d="M-60 0a60 52 0 0 1 120 0q-15-14-30 0-15-14-30 0-15-14-30 0-15-14-30 0z" fill="#ff5d4d" ${trait}/>`,
  lunettes: () => `<rect x="-58" y="-18" width="50" height="38" rx="14" fill="${ENCRE}" ${trait}/><rect x="8" y="-18" width="50" height="38" rx="14" fill="${ENCRE}" ${trait}/><path d="M-8-6h16" ${trait}/><path d="M-46-6l10-6M20-6l10-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  plots: ({ n }) => Array.from({ length: n }, (_, i) => `<rect x="${i * 180 - 330}" y="-4" width="120" height="${40}" rx="12" fill="${i ? '#0fa3a3' : '#9fb4c4'}" ${trait}/>`).join(''),
  tortue: ({ cap = 0 }) => `
    <g class="pivot" style="transform:rotate(${-cap}deg)">
      <path d="M-14-24l-8-14M-14 24l-8 14M16-22l10-12M16 22l10 12M-32 0h-12" stroke-width="10" ${trait}/>
      <circle cx="42" r="13" fill="#8bd450" ${trait}/><circle cx="47" cy="-4" r="2.5" fill="${ENCRE}"/><circle cx="47" cy="4" r="2.5" fill="${ENCRE}"/>
      <ellipse rx="33" ry="27" fill="#2fb65d" ${trait}/><path d="M-12-10h22l8 10-8 10h-22l-8-10z" fill="#8bd450" stroke-width="3" ${trait}/>
    </g>`,
  trait: ({ dx, dy }) => `<path class="trace" pathLength="1" d="M0 0L${dx} ${dy}" stroke="#ff5d4d" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  fusee: ({ feu }) => `
    ${feu ? '<path class="flamme" d="M-26 92q-6 50 26 84 32-34 26-84z" fill="#ffc42e" stroke="#ff5d4d" stroke-width="8"/>' : ''}
    <path d="M-40 40l-34 52h40zM40 40l34 52h-40z" fill="#ff5d4d" ${trait}/>
    <path d="M0-140q56 54 46 142l-12 90h-68l-12-90q-10-88 46-142z" fill="#fff" ${trait}/>
    <path d="M0-140q28 28 39 66h-78q11-38 39-66z" fill="#ff5d4d" ${trait}/><circle cy="-26" r="19" fill="#7fc9ec" ${trait}/>`,
  question: ({ texte: t, reponse }) => {
    const l = Math.max(170, t.length * 15 + 44)
    return `<rect x="${-l / 2}" y="-40" width="${l}" height="66" rx="16" fill="#fff" ${trait}/>${texte(t, 0, -5, 25)}
      <rect x="-40" y="16" width="80" height="38" rx="19" fill="${reponse === 'oui' ? '#2fb65d' : '#ff5d4d'}" ${trait}/>${texte(reponse, 0, 36, 21, '#fff')}`
  },
  loco: () => `<path d="M-76 44h146" ${trait}/><rect x="-66" y="-62" width="62" height="98" rx="8" fill="#ff5d4d" ${trait}/><rect x="-52" y="-46" width="34" height="32" rx="4" fill="#7fc9ec" ${trait}/><rect x="-8" y="-20" width="72" height="56" rx="10" fill="#ff5d4d" ${trait}/><path d="M26-20v-32h20v32" fill="#9fb4c4" ${trait}/><circle cx="-36" cy="46" r="18" fill="${ENCRE}"/><circle cx="34" cy="46" r="18" fill="${ENCRE}"/>`,
  wagon: ({ valeur, numero, actif }) => `
    <path d="M-88 30h20" stroke-width="7" ${trait}/><rect x="-66" y="-46" width="132" height="80" rx="10" fill="${actif ? '#ffc42e' : '#fff'}" ${trait}/>${texte(valeur, 0, -5, 24)}
    <circle cx="-34" cy="42" r="16" fill="${ENCRE}"/><circle cx="34" cy="42" r="16" fill="${ENCRE}"/>${texte(numero, 0, 84, 28)}`,
  // Un mot, une lettre par case. « _ » dessine une case vide.
  lettres: ({ texte: t, actif = null, zone = null, numeros }) =>
    [...t].map((c, i) => {
      const x = (i - (t.length - 1) / 2) * 84
      return `<rect x="${x - 36}" y="-42" width="72" height="84" rx="12" fill="${i === actif || (zone && i >= zone[0] && i < zone[1]) ? '#ffc42e' : c === '_' ? '#9fb4c4' : '#fff'}" ${trait}/>${c === '_' ? '' : texte(c, x, 2, 42)}${numeros ? texte(i, x, 68, 26) : ''}`
    }).join(''),
  // n billes, en vrac ou par paquets ; celles qui restent sont en jaune.
  billes: ({ n, paquet }) => {
    const parCol = paquet ?? 3
    const cols = Math.ceil(n / parCol)
    const complets = paquet ? Math.floor(n / paquet) * paquet : n
    const [pasX, pasY] = [paquet ? 74 : 60, paquet > 3 ? 42 : 56]
    const cadres = paquet ? Array.from({ length: complets / paquet }, (_, i) =>
      `<rect x="${(i - (cols - 1) / 2) * pasX - 31}" y="${(-(parCol - 1) / 2) * pasY - 28}" width="62" height="${(parCol - 1) * pasY + 56}" rx="20" fill="#fff" ${trait}/>`).join('') : ''
    return cadres + Array.from({ length: n }, (_, i) =>
      `<circle cx="${(Math.floor(i / parCol) - (cols - 1) / 2) * pasX}" cy="${((i % parCol) - (parCol - 1) / 2) * pasY}" r="17" fill="${i < complets ? '#ff5d4d' : '#ffc42e'}" ${trait}/>`).join('')
  },
  interrupteur: ({ nom, vrai }) => `
    <rect x="-72" y="-40" width="144" height="76" rx="38" fill="${vrai ? '#2fb65d' : '#9fb4c4'}" ${trait}/>
    <circle cx="${vrai ? 34 : -34}" cy="-2" r="28" fill="#fff" ${trait}/>${texte(vrai ? 'True' : 'False', vrai ? -28 : 30, 0, 20, vrai ? '#fff' : ENCRE)}
    <rect x="-60" y="50" width="120" height="34" rx="6" fill="#fff" ${trait}/>${texte(nom, 0, 68, 21)}`,
  grille: ({ rangs, colonnes, pleines }) =>
    Array.from({ length: rangs * colonnes }, (_, i) => {
      const x = ((i % colonnes) - colonnes / 2) * 88
      const y = (Math.floor(i / colonnes) - rangs / 2) * 88
      return `<rect x="${x + 4}" y="${y + 4}" width="80" height="80" rx="10" fill="${i < pleines ? '#ff5d4d' : '#fff'}" ${trait}/>${i < pleines ? texte('#', x + 44, y + 46, 40, '#fff') : ''}`
    }).join(''),
  coffre: ({ ouvert }) => `
    ${ouvert ? `<path d="M-84-18l-10-66q0-22 24-22h140q24 0 24 22l-10 66z" fill="#8a4f22" ${trait}/><circle cx="-34" cy="-24" r="20" fill="#ffc42e" ${trait}/><circle cx="34" cy="-24" r="20" fill="#ffc42e" ${trait}/><circle cy="-34" r="22" fill="#ffc42e" ${trait}/>` : `<path d="M-90-12v-24q0-44 44-44h92q44 0 44 44v24z" fill="#e9a15b" ${trait}/>`}
    <rect x="-90" y="-12" width="180" height="92" rx="8" fill="#e9a15b" ${trait}/>
    <circle cx="-34" cy="32" r="17" fill="${ouvert ? '#2fb65d' : '#fff'}" ${trait}/><circle cx="34" cy="32" r="17" fill="${ouvert ? '#2fb65d' : '#fff'}" ${trait}/>
    <path d="M-34 28v9M34 28v9" ${trait}/>`,
  // Éléments rangés en mémoire ; x est le bord gauche.
  liste: ({ valeurs }) => valeurs.map((v, i) =>
    `<rect x="${i * 100}" y="-34" width="100" height="68" rx="8" fill="#8fe3c8" ${trait}/>${texte(v, i * 100 + 50, 2, 24)}`).join(''),
  etiquette: ({ nom, dx, dy }) => {
    const a = Math.atan2(dy, dx - 40)
    const bout = (d) => `${dx - 20 * Math.cos(a + d)} ${dy - 20 * Math.sin(a + d)}`
    return `<path d="M40 0L${dx} ${dy}M${bout(0.5)}L${dx} ${dy}L${bout(-0.5)}" fill="none" ${trait}/><rect x="-40" y="-28" width="80" height="56" rx="8" fill="#fff" ${trait}/>${texte(nom, 0, 2, 28)}`
  },
  // Un nombre en binaire : une ampoule par bit, avec ce qu'elle vaut.
  ampoules: ({ bits, valeurs, actif = null }) => [...bits].map((b, i) => {
    const x = (i - (bits.length - 1) / 2) * 110
    return `<g transform="translate(${x} 0)">${i === actif ? '<rect x="-50" y="-66" width="100" height="164" rx="18" fill="#fff"/>' : ''}
      <path d="M-14 34h28v16h-28z" fill="#9fb4c4" ${trait}/><circle r="36" fill="${b === '1' ? '#ffc42e' : '#9fb4c4'}" ${trait}/>${texte(b, 0, 3, 34)}
      ${valeurs ? texte(2 ** (bits.length - 1 - i), 0, 76, 28) : ''}</g>`
  }).join(''),
  chrono: ({ valeur }) => `
    <path d="M0-92v-22M-18-116h36M62-70l16-16" stroke-width="9" ${trait}/><circle r="92" fill="#fff" ${trait}/>
    <path d="M0-78v10M0 68v10M-78 0h10M68 0h10" ${trait}/>${texte(valeur, 0, 3, 40)}`,
  fichier: ({ nom, lignes = [] }) => `
    <path d="M-90-110h130l50 50v170h-180z" fill="#fff" ${trait}/><path d="M40-110v50h50" fill="#c4e4ee" ${trait}/>
    ${lignes.map((l, i) => `<text class="mono" x="-72" y="${-36 + i * 32}" font-size="22" fill="${ENCRE}">${echapper(l)}</text>`).join('')}
    <rect x="-80" y="84" width="160" height="38" rx="8" fill="#ffc42e" ${trait}/>${texte(nom, 0, 104, 20)}`,
  // L'écran de pixel, à l'échelle : 400 sur 300. ['r', x, y, l, h, couleur], ['c', x, y, r, couleur], ['t', x, y, texte]
  toile: ({ formes = [], axes }) => `
    <rect x="-200" y="-150" width="400" height="300" fill="#fff"/>
    ${formes.map(([g, x, y, ...p]) => g === 'r'
      ? `<rect x="${x - 200}" y="${y - 150}" width="${p[0]}" height="${p[1]}" fill="${p[2]}"/>`
      : g === 'c' ? `<circle cx="${x - 200}" cy="${y - 150}" r="${p[0]}" fill="${p[1]}"/>`
      : `<text x="${x - 200}" y="${y - 130}" font-size="26" class="mono" fill="${ENCRE}">${echapper(p[0])}</text>`).join('')}
    <rect x="-200" y="-150" width="400" height="300" rx="4" fill="none" ${trait}/>
    ${axes ? `<path d="M-200-168h390l-12-8m12 8l-12 8M-218-150v290l-8-12m8 12l8-12" fill="none" stroke="#ff5d4d" stroke-width="5" stroke-linecap="round"/>
      ${texte('0', -222, -170, 22)}${texte('x 400', 160, -190, 22)}${texte('y', -240, 90, 22)}${texte('300', -250, 122, 22)}` : ''}`,
  clavier: ({ active }) => [['haut', 0, -48, 0], ['gauche', -80, 32, -90], ['bas', 0, 32, 180], ['droite', 80, 32, 90]]
    .map(([n, x, y, r]) => `<g transform="translate(${x} ${y + (n === active ? 5 : 0)})"><rect x="-36" y="-36" width="72" height="72" rx="12" fill="${n === active ? '#ffc42e' : '#fff'}" ${trait}/><path transform="rotate(${r})" d="M0 16v-30M-13-3L0-17 13-3" fill="none" ${trait} /></g>`).join(''),
  musique: ({ couleur = '#ff5d4d' }) => `<path d="M-18 34v-78l52-12v76" fill="none" stroke-width="8" ${trait}/><ellipse cx="-32" cy="36" rx="17" ry="13" fill="${couleur}" ${trait}/><ellipse cx="20" cy="22" rx="17" ry="13" fill="${couleur}" ${trait}/>`,
  de: ({ texte: t, tourne }) => `<g class="${tourne ? 'roule' : ''}"><rect x="-46" y="-46" width="92" height="92" rx="20" fill="#fff" ${trait}/>${texte(t, 0, 3, 44)}</g>`,
}

const MINI = { robot: 0.62 }
const PROFONDEUR = { route: 0, plots: 0, trait: 1, jeton: 3 }
const etatA = (etapes, n) => {
  const etat = {}
  for (const { scene } of etapes.slice(0, n + 1))
    for (const [id, maj] of Object.entries(scene ?? {})) {
      if (maj === null) delete etat[id]
      else etat[id] = { ...etat[id], ...maj }
    }
  return etat
}

export class Scene {
  #svg
  #vus = new Map()

  constructor(conteneur) {
    this.#svg = document.createElementNS(NS, 'svg')
    this.#svg.setAttribute('viewBox', '0 0 800 440')
    this.#svg.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 4; i++) this.#svg.append(document.createElementNS(NS, 'g'))
    conteneur.append(this.#svg)
  }

  montrer(etapes, n) {
    const etat = etatA(etapes, n)
    for (const [id, vu] of this.#vus)
      if (!etat[id]) {
        vu.g.classList.add('part')
        setTimeout(() => vu.g.remove(), 260)
        this.#vus.delete(id)
      }
    for (const [id, a] of Object.entries(etat)) {
      const { x, y, type, ...props } = a
      let vu = this.#vus.get(id)
      if (!vu) {
        const g = document.createElementNS(NS, 'g')
        const dedans = document.createElementNS(NS, 'g')
        g.setAttribute('class', 'acteur')
        dedans.setAttribute('class', type === 'trait' ? '' : 'entre')
        g.append(dedans)
        this.#svg.children[PROFONDEUR[type] ?? 2].append(g)
        vu = { g, dedans }
        this.#vus.set(id, vu)
      }
      const taille = props.mini && MINI[type] ? ` scale(${MINI[type]})` : ' scale(1)'
      vu.g.style.transform = `translate(${x}px, ${y}px)${taille}`
      const cle = JSON.stringify(props)
      if (vu.cle === cle) continue
      vu.cle = cle
      // La tortue et les jetons gardent leur dessin pour que rotation et taille soient animées.
      const souple = vu.dedans.querySelector('.pivot, .taille')
      if (souple && (type === 'tortue' || (type === 'jeton' && vu.texte === props.texte))) {
        if (type === 'tortue') souple.style.transform = `rotate(${-props.cap}deg)`
        else {
          souple.style.transform = `scale(${props.petit ? 0.78 : 1})`
          souple.style.opacity = props.efface ? 0 : 1
        }
      } else vu.dedans.innerHTML = ACTEURS[type](props)
      vu.texte = props.texte
    }
  }
}

export const vignette = ({ type, ...props }, cadre = '-110 -125 220 240') =>
  `<svg viewBox="${cadre}" aria-hidden="true">${ACTEURS[type](props)}</svg>`
