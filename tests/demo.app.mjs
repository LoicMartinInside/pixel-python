// Mode démonstration : tout est ouvert, et la vraie progression reste intacte.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { _electron } from 'playwright-core'
import electron from 'electron'
import { niveaux } from '../src/lecons/index.js'

const { APP, CAPTURES } = process.env
const profil = mkdtempSync(path.join(tmpdir(), 'pixel-'))
let app, page
const ouvrir = async (...options) => {
  app = await _electron.launch({
    executablePath: APP ?? electron,
    timeout: 45_000,
    args: [...(APP ? [] : [path.resolve(import.meta.dirname, '..')]), `--user-data-dir=${profil}`, ...options],
  })
  page = await app.firstWindow()
  page.setDefaultTimeout(12_000)
  await page.waitForSelector('.carte')
}
const verrous = () => page.locator('.niveaux .verrouille').count()
// Le raccourci est capté par la fenêtre, pas par la page.
const raccourci = () => app.evaluate(({ BrowserWindow }) => {
  const wc = BrowserWindow.getAllWindows()[0].webContents
  wc.sendInputEvent({ type: 'keyDown', keyCode: 'D', modifiers: ['control', 'shift'] })
  wc.sendInputEvent({ type: 'keyUp', keyCode: 'D', modifiers: ['control', 'shift'] })
})
try {
  await ouvrir()
  assert.equal(await verrous(), 4)
  await page.evaluate(() => localStorage.setItem('pixel-python', JSON.stringify({ reussies: { 'afficher/1': true }, fichiers: { 'a.txt': 'moi' }, codes: { 'afficher/1': 'print("Bonjour")' } })))
  const avant = await page.evaluate(() => localStorage.getItem('pixel-python'))
  await raccourci()
  await page.waitForSelector('.demo')
  assert.equal(await verrous(), 0)
  await page.locator('.niveaux button').nth(3).click()
  assert.equal(await page.locator('.arret').count(), niveaux[3].lecons.length + 1)
  if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, 'demo.png') })
  await page.locator('.arret').nth(5).click()
  await page.locator('.barre button').nth(2).click()
  await page.waitForSelector('.monaco .view-lines')
  await page.keyboard.type('# essai')
  await page.waitForTimeout(500)
  assert.equal(await page.evaluate(() => localStorage.getItem('pixel-python')), avant)
  await raccourci()
  await page.waitForFunction(() => document.querySelector('.carte') && !document.querySelector('.demo'))
  assert.match(await page.textContent('.compte'), /1 mission sur/)
  // Au retour, l'ancienne sauvegarde reçoit un carnet ; le reste est intact.
  const { carnet, vues, ...reste } = await page.evaluate(() => JSON.parse(localStorage.getItem('pixel-python')))
  assert.deepEqual(reste, JSON.parse(avant))
  assert.deepEqual([vues, carnet.idees, carnet.mots], [{}, 0, { print: true }])
  console.log('ok - raccourci : aller et retour sans toucher à la progression')
  await app.close()
  await ouvrir('--demo')
  assert.equal(await verrous(), 0)
  assert.match(await page.textContent('.compte'), /0 mission sur/)
  console.log('ok - option --demo')
} catch (e) {
  console.error('ÉCHEC', e)
  process.exitCode = 1
} finally {
  await app.close().catch(() => {})
  rmSync(profil, { recursive: true, force: true })
}
