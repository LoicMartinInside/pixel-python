// Le parcours JavaScript dans la vraie application, avec ses règles de sécurité.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { lancerApp } from './_lancer.mjs'
import { lecons as leconsPython } from '../src/lecons/index.js'
import { lecons } from '../src/lecons/javascript/index.js'

const { CAPTURES } = process.env
const profil = mkdtempSync(path.join(tmpdir(), 'pixel-'))
const TOTAL = lecons.length * 3
const problemes = []
let app, page
const photo = (nom) => CAPTURES && page.screenshot({ path: path.join(CAPTURES, nom + '.png') })
const ouvrir = async () => {
  app = await lancerApp(profil)
  page = app.page
  page.setDefaultTimeout(15_000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problemes.push(m.text()))
  page.on('pageerror', (e) => problemes.push(String(e)))
  await page.waitForSelector('.carte')
}
const ecrire = async (code) => {
  await page.locator('.monaco textarea, .monaco .native-edit-context').first().focus()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  await page.evaluate((t) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', t)
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, code)
}
const attendre = (t) => page.waitForFunction((t) => document.querySelector('.sortie').textContent.includes(t) && !document.querySelector('.stop'), t)
const lancer = async (code, attendu) => {
  await ecrire(code)
  await page.click('[data-lancer]')
  await attendre(attendu)
}
const choisir = (nom) => page.locator('.langages button', { hasText: nom }).click()
const etape = (n) => page.locator('.barre button').nth(n + 1).click()
const sauvegarde = () => page.evaluate(() => JSON.parse(localStorage.getItem('pixel-python')))

try {
  await ouvrir()
  await choisir('JavaScript')
  assert.match(await page.textContent('.langages p'), /encore 25 missions/)
  await photo('js-verrouille')
  // 25 missions de Python réussies, dans une sauvegarde d'avant JavaScript.
  await page.evaluate((ids) => localStorage.setItem('pixel-python', JSON.stringify({ reussies: Object.fromEntries(ids.map((i) => [i, true])) })),
    leconsPython.flatMap((l) => [1, 2, 3].map((i) => `${l.id}/${i}`)).slice(0, 25))
  await page.reload()
  await page.waitForSelector('.carte')
  await choisir('JavaScript')
  await page.waitForFunction((n) => document.querySelector('.compte').textContent.includes(`0 mission sur ${n}`), TOTAL)
  assert.equal(await page.locator('.arret').count(), lecons.length + 1)
  await photo('js-carte')
  console.log('ok - JavaScript s’ouvre à la 25e mission de Python')

  await page.locator('.arret').first().click()
  await photo('js-animation')
  await etape(1)
  await page.waitForFunction(() => document.querySelector('[data-python]').textContent === 'JavaScript est prêt')
  await lancer('console.lgo("Bonjour")', 'Voulais-tu')
  assert.match(await page.textContent('.erreur'), /ligne 1.*« \.log »/)
  await photo('js-erreur')
  await ecrire('let nom = prompt("Nom ? ");\nconsole.log("Salut", nom);')
  await page.click('[data-lancer]')
  await page.fill('.reponse', 'Zoé')
  await page.press('.reponse', 'Enter')
  await attendre('Salut Zoé')
  console.log('ok - erreur expliquée, prompt() avec accents')

  await lancer('let vies = 3;\nlet x = 0;\nwhile (vies > 0) {\n    x++;\n}', '« vies » ne change pas')
  assert.match(await page.textContent('[data-python]'), /prêt/, 'l’ouvrier n’a pas eu besoin de redémarrer')
  await lancer('let l = [];\nwhile (true) {\n    l.push(1);\n}', 'mémoire est pleine')
  await lancer('function f(n) {\n    return f(n + 1);\n}\nf(1);', 'elle-même')
  assert.match(await page.textContent('.erreur'), /ligne 2/)
  await ecrire('while (true) {}')
  await page.click('[data-lancer]')
  await page.click('.stop')
  await attendre('arrêté')
  await lancer('console.log(6 * 7);', '42')
  console.log('ok - boucle, mémoire, récursion et Stop')

  // Le programme de l'enfant n'a accès à aucune adresse, et la page elle-même n'exécute pas de texte.
  const requete = 'const r = new XMLHttpRequest();\nr.open("GET", "app://pixel/index.html", false);\ntry {\n    r.send();\n    console.log("OUVERT");\n} catch {\n    console.log("bloqué");\n}'
  const avant = problemes.length
  await lancer(requete, 'bloqué')
  assert.equal(await page.evaluate(() => fetch('app://pixel/index.html').then((r) => r.ok)), true, 'la même adresse répond à la page')
  // Dans un setTimeout : le pilotage lève cette interdiction pendant ses propres appels.
  assert.match(await page.evaluate(() => new Promise((ok) => setTimeout(() => { try { ok(new Function('return "exécuté"')()) } catch (e) { ok(e.name) } }))), /EvalError/)
  assert.ok(problemes.slice(avant).every((p) => /Content Security Policy/.test(p)), problemes.join('\n'))
  problemes.length = avant
  console.log('ok - programme isolé du réseau')

  for (const [i, lecon] of lecons.entries()) {
    await page.click('[data-carte]')
    await page.locator('.arret').nth(i).click()
    for (let k = 1; k < lecon.etapes.length; k++) await page.click('[data-apres]')
    await photo('js-lecon-' + (i + 1))
    for (const [j, m] of lecon.missions.entries()) {
      await etape(j + 1)
      await page.waitForSelector('.monaco .view-lines')
      if (i === 0 && j === 1) await photo('js-traduis')
      await ecrire(m.solution)
      await page.click('[data-verifier]')
      await page.waitForSelector('.bulle.gagne')
    }
  }
  await photo('js-gagne')
  assert.match(await page.textContent('.bulle.gagne button'), /carte/)
  await page.click('[data-carte]')
  assert.match(await page.textContent('.compte'), new RegExp(`${TOTAL} missions sur ${TOTAL}`))
  await page.locator('.bac').click()
  assert.equal(await page.textContent('.onglet'), 'bac_a_sable.js')
  await page.click('.sortir')
  assert.match(await page.textContent('.collection h3'), /mots? de JavaScript/)
  await photo('js-carnet')
  await page.click('[data-rester]')
  console.log('ok - toutes les missions, puis le carnet')

  await app.fermer()
  await ouvrir()
  assert.match(await page.textContent('.compte'), new RegExp(`${TOTAL} missions sur ${TOTAL}`), 'le langage est retenu')
  await choisir('Python')
  await page.waitForFunction((n) => document.querySelector('.compte').textContent.includes(`25 missions sur ${n}`), leconsPython.length * 3)
  const s = await sauvegarde()
  assert.ok(s.carnets.javascript.mots['console.log'] && !s.carnet.mots['console.log'])
  await page.setViewportSize({ width: 960, height: 640 })
  await photo('js-petit')
  console.log('ok - deux progressions séparées, retrouvées après redémarrage')
  assert.deepEqual(problemes, [])
} catch (e) {
  console.error('ÉCHEC', e, problemes)
  await photo('js-echec')?.catch(() => {})
  process.exitCode = 1
} finally {
  await app?.fermer()
  rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
