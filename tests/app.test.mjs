// Pilote la vraie application (après `npm run build`). CAPTURES=dossier enregistre des images.
// APP=chemin teste une version empaquetée au lieu des sources.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { lancerApp } from './_lancer.mjs'
import { lecons, niveaux } from '../src/lecons/index.js'

const { CAPTURES } = process.env
const profil = mkdtempSync(path.join(tmpdir(), 'pixel-'))
const ouvrir = async () => {
  const app = await lancerApp(profil)
  const page = app.page
  page.setDefaultTimeout(15_000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problemes.push(m.text()))
  page.on('pageerror', (e) => problemes.push(String(e)))
  await page.waitForSelector('.carte')
  return [app, page]
}
const problemes = []
let [app, page] = await ouvrir()
const photo = (nom) => CAPTURES && page.screenshot({ path: path.join(CAPTURES, nom + '.png') })
const arret = (n) => page.locator('.arret').nth(n - 1).click()
const etape = (n) => page.locator('.barre button').nth(n + 1).click() // 0 = animation
const ecrire = async (code) => {
  await page.locator('.monaco textarea, .monaco .native-edit-context').first().focus()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  // Collage sans passer par le presse-papiers du système, partagé entre les tests lancés en parallèle.
  await page.evaluate((t) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', t)
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, code)
}
const lancer = () => page.click('[data-lancer]')
const verifier = () => page.click('[data-verifier]')
const etapeOk = (t) => console.log('ok -', t)

try {
  assert.equal(await page.evaluate(() => crossOriginIsolated), true)
  await photo('carte')
  await page.click('[data-aller]')
  await page.waitForSelector('.decouvrir')
  const { etapes } = lecons[0]
  for (let i = 1; i < etapes.length; i++) await page.click('[data-apres]')
  assert.match(await page.textContent('[data-apres]'), /À toi/)
  await page.click('[data-apres]')
  await page.waitForSelector('.monaco .view-lines')
  etapeOk('animation puis passage à la mission')

  await verifier()
  await page.waitForSelector('.bulle.rate')
  await ecrire('pritn("Bonjour tout le monde")')
  await verifier()
  await page.waitForSelector('.erreur')
  assert.match(await page.textContent('.erreur'), /« print »/)
  await page.waitForSelector('.ligne-erreur')
  await photo('erreur')
  await ecrire('print("Bonjour tout le monde")')
  await verifier()
  await page.waitForSelector('.bulle.gagne')
  await photo('gagne')
  etapeOk('erreur expliquée puis mission réussie')

  await page.click('[data-carte]')
  assert.match(await page.textContent('.compte'), new RegExp(`1 mission sur ${lecons.length * 3}`))
  await arret(4)
  await etape(1)
  await ecrire(lecons[3].missions[0].solution)
  await lancer()
  await page.fill('.reponse', 'Zoé')
  await photo('question')
  await page.press('.reponse', 'Enter')
  await page.waitForFunction(() => document.querySelector('.sortie').textContent.includes('Enchanté Zoé'))
  etapeOk('input() avec accents')

  await ecrire('while True:\n    pass')
  await lancer()
  await page.waitForTimeout(400)
  await page.click('.stop')
  await page.waitForFunction(() => document.querySelector('.sortie').textContent.includes('arrêté'))
  await ecrire('print(6 * 7)')
  await lancer()
  await page.waitForFunction(() => document.querySelector('.sortie').textContent.includes('42'))
  etapeOk('boucle infinie arrêtée, puis Python repart')

  const attendre = (t, timeout = 15_000) => page.waitForFunction((t) => document.querySelector('.sortie').textContent.includes(t) && !document.querySelector('.stop'), t, { timeout })
  await ecrire('vies = 3\nx = 0\nwhile vies > 0:\n    x = x + 1')
  await lancer()
  await attendre('ligne 3')
  assert.match(await page.textContent('.erreur'), /« vies » ne change pas/)
  assert.match(await page.textContent('[data-python]'), /prêt/, 'Python n’a pas eu besoin de redémarrer')
  await photo('boucle-infinie')
  await ecrire('import time\nfor i in range(7):\n    time.sleep(1)\nprint("patience")')
  await lancer()
  await attendre('patience')
  etapeOk('boucle infinie arrêtée toute seule et expliquée, attente permise')

  await ecrire('while True:\n    try:\n        while True:\n            x = 1\n    except:\n        pass')
  await lancer()
  await attendre('sans s’arrêter')
  for (const code of ['t = "abcdefgh"\nwhile True:\n    t = t + t', 'def f(n):\n    return f(n + 1)\nf(1)']) {
    await ecrire(code)
    await lancer()
    await page.waitForFunction(() => !document.querySelector('.stop') && /mémoire|trop de place|sans jamais/.test(document.querySelector('.sortie').textContent), null, { timeout: 25_000 })
    console.log('     ', (await page.textContent('.sortie')).slice(0, 110))
  }
  await ecrire('print(6 * 7)')
  await lancer()
  await attendre('42', 25_000)
  etapeOk('Python repart après une boucle têtue, une mémoire pleine et une récursion')

  await ecrire('n = input()\nwhile True:\n    pass')
  await verifier()
  await page.waitForSelector('.bulle.rate')
  assert.match(await page.textContent('.bulle'), /jamais/)
  etapeOk('vérification coupée après 10 secondes')

  await page.click('[data-carte]')
  await arret(7)
  await etape(3)
  await ecrire(lecons[6].missions[2].solution)
  await verifier()
  await page.waitForSelector('.bulle.gagne')
  await photo('tortue')
  etapeOk('dessin à la tortue')

  // Sur un petit écran, aucun bouton ne doit passer sous le dessin, même pendant l'exécution.
  await page.setViewportSize({ width: 960, height: 640 })
  const caches = () => page.evaluate(() => [...document.querySelectorAll('.onglets button')].filter((b) => {
    const r = b.getBoundingClientRect()
    return [r.left + 3, r.right - 3].some((x) => !b.contains(document.elementFromPoint(x, r.top + r.height / 2)))
  }).map((b) => b.textContent))
  assert.deepEqual(await caches(), [])
  await photo('petit-ecran')
  await ecrire('while True:\n    pass')
  await page.click('[data-lancer]')
  await page.waitForSelector('.stop')
  assert.deepEqual(await caches(), [])
  await page.click('.stop')
  await page.waitForSelector('.stop', { state: 'detached' })
  await page.setViewportSize({ width: 1280, height: 820 })
  etapeOk('boutons visibles sur un petit écran')

  await page.click('[data-carte]')
  await page.locator('.bac').click()
  await lancer()
  await page.waitForFunction(() => document.querySelector('.sortie').textContent.includes('terminé'))
  await page.waitForTimeout(3000)
  await photo('bac')
  etapeOk('bac à sable')

  // Niveaux : verrouillé, puis ouvert par la 25e mission.
  await page.click('[data-carte]')
  await page.locator('.niveaux button').nth(1).click()
  assert.match(await page.textContent('.portail'), /encore 23 missions/)
  await photo('verrouille')
  const avantNiveaux = await page.evaluate(() => localStorage.getItem('pixel-python'))
  await page.evaluate((ids) => {
    const d = JSON.parse(localStorage.getItem('pixel-python'))
    d.reussies = Object.fromEntries(ids.map((i) => [i, true]))
    localStorage.setItem('pixel-python', JSON.stringify(d))
  }, lecons.flatMap((l) => [1, 2, 3].map((i) => `${l.id}/${i}`)).slice(3, 27))
  await page.reload()
  await page.waitForSelector('.carte')
  await photo('niveau1')
  await arret(1)
  await etape(1)
  await verifier()
  await page.waitForFunction(() => document.querySelector('.bulle.gagne p')?.textContent.includes('débloqué le niveau 2'))
  await page.click('[data-carte]')
  await page.locator('.niveaux button').nth(1).click()
  assert.equal(await page.locator('.arret').count(), niveaux[1].lecons.length + 1)
  await page.locator('.niveaux button').nth(2).click()
  assert.match(await page.textContent('.portail'), new RegExp(`encore ${niveaux[2].requis} missions`))
  await page.locator('.niveaux button').nth(1).click()
  await photo('debloque')
  await page.evaluate((d) => localStorage.setItem('pixel-python', d), avantNiveaux)
  await page.reload()
  await page.waitForSelector('.carte')
  etapeOk('le niveau 2 se débloque à la 25e mission')

  await app.fermer()
  ;[app, page] = await ouvrir()
  assert.match(await page.textContent('.compte'), new RegExp(`2 missions sur ${lecons.length * 3}`))
  await arret(4)
  await etape(1)
  await page.waitForFunction(() => document.querySelector('.view-lines')?.textContent.includes('while'))
  etapeOk('progression et programmes retrouvés après redémarrage')
  assert.deepEqual(problemes, [])
  etapeOk('aucune erreur dans la console')
} catch (e) {
  await photo('echec')
  console.error('ÉCHEC', e, problemes)
  process.exitCode = 1
} finally {
  await app?.fermer()
  rmSync(profil, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
