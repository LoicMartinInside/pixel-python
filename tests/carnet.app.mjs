// Quitter : le carnet raconte la séance, propose une expérience, puis l'application se ferme.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { _electron } from 'playwright-core'
import electron from 'electron'

const { APP, CAPTURES } = process.env
const profil = mkdtempSync(path.join(tmpdir(), 'pixel-'))
let app, page
const problemes = []
const ouvrir = async () => {
  app = await _electron.launch({
    executablePath: APP ?? electron,
    timeout: 45_000,
    args: [...(APP ? [] : [path.resolve(import.meta.dirname, '..')]), `--user-data-dir=${profil}`],
  })
  page = await app.firstWindow()
  page.setDefaultTimeout(15_000)
  page.on('pageerror', (e) => problemes.push(String(e)))
  await page.waitForSelector('.carte')
}
const photo = (nom) => CAPTURES && page.screenshot({ path: path.join(CAPTURES, nom + '.png') })
const ecrire = async (code) => {
  await page.locator('.monaco textarea, .monaco .native-edit-context').first().focus()
  await page.keyboard.press('Control+A')
  await page.evaluate((t) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', t)
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, code)
}
const pret = () => page.waitForFunction(() => document.querySelector('[data-python]').textContent.includes('prêt'), null, { timeout: 30_000 })
const lancer = async (code, attendu) => {
  await ecrire(code)
  await page.click('[data-lancer]')
  await page.waitForFunction((t) => document.querySelector('.sortie').textContent.includes(t) && !document.querySelector('.stop'), attendu)
}
const fermer = async () => {
  const fini = new Promise((ok) => app.process().once('exit', ok))
  await page.click('[data-fermer]')
  await Promise.race([fini, new Promise((_, non) => setTimeout(() => non(new Error('l’application ne s’est pas fermée')), 8000))])
}
try {
  await ouvrir()
  await page.click('[data-quitter]')
  assert.match(await page.textContent('.aurevoir'), /Même une petite visite compte/)
  assert.equal(await page.locator('.faits').count(), 0, 'aucun zéro affiché')
  assert.equal(await page.locator('.bilan').count(), 0)
  await photo('carnet-vide')
  await page.click('[data-rester]')
  await page.locator('.arret').first().click()
  await page.locator('.barre button').nth(2).click()
  await pret()
  await lancer('pritn("Bonjour")', 'Oups')
  await lancer('print("Bonjour tout le monde")', 'terminé')
  await page.click('[data-verifier]')
  await page.waitForSelector('.bulle.gagne')
  await page.click('[data-carte]')
  await page.locator('.bac').click()
  await lancer('from pixel import *\nfor i in range(20):\n    cercle(i * 20, 150, 10, "red")', 'terminé')
  await page.click('.sortir')
  const texte = (await page.textContent('.carnet')).replace(/\s+/g, ' ')
  for (const t of ['3idées testées', '1surprise', '1rebond', '1 mission tentée (dont 1 réussie)']) assert.ok(texte.includes(t), `${t} : ${texte}`)
  assert.deepEqual(await page.locator('.mots .nouveau').allTextContents(), ['print', 'cercle'])
  await photo('carnet')
  const une = await page.textContent('.idee p')
  await page.click('[data-autre]')
  const autre = await page.textContent('.idee p')
  assert.notEqual(une, autre)
  console.log('ok - carnet de la séance')
  await fermer()
  console.log('ok - l’application se ferme')

  await ouvrir()
  assert.equal(await page.textContent('.idee-accueil span'), autre, 'l’idée attend sur la carte')
  await photo('carnet-accueil')
  await page.setViewportSize({ width: 960, height: 640 })
  await page.evaluate(() => document.querySelector('[data-quitter]').scrollIntoView())
  await photo('carnet-accueil-petit')
  await page.click('[data-licences]')
  await page.waitForFunction(() => document.querySelector('.licences pre').textContent.includes('Mozilla Public License'))
  await photo('licences')
  await page.click('[data-carte]')
  await page.click('[data-idee]')
  assert.equal(await page.textContent('.consigne .idee p'), autre)
  await photo('carnet-bac')
  await page.click('.sortir')
  assert.match(await page.textContent('.bilan'), /3 idées testées, 1 mission tentée \(dont 1 réussie\), 1 rebond/)
  await photo('carnet-petit')
  await fermer()
  assert.deepEqual(problemes, [])
  console.log('ok - carnet et idée retrouvés au retour')
} catch (e) {
  console.error('ÉCHEC', e, problemes)
  await photo('carnet-echec')?.catch(() => {})
  process.exitCode = 1
} finally {
  await app.close().catch(() => {})
  rmSync(profil, { recursive: true, force: true, maxRetries: 5 })
}
