// Pilote l'application sur ce que le niveau 3 ajoute : fichiers, écran, clavier et son.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { _electron } from 'playwright-core'
import electron from 'electron'
import { lecons, niveaux } from '../src/lecons/index.js'

const { CAPTURES, APP } = process.env
const profil = mkdtempSync(path.join(tmpdir(), 'pixel-'))
const problemes = []
const ouvrir = async () => {
  const app = await _electron.launch({
    executablePath: APP ?? electron,
    timeout: 45_000,
    args: [...(APP ? [] : [path.resolve(import.meta.dirname, '..')]), `--user-data-dir=${profil}`],
  })
  const page = await app.firstWindow()
  page.setDefaultTimeout(12_000)
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('willReadFrequently') && problemes.push(m.text()))
  page.on('pageerror', (e) => problemes.push(String(e)))
  await page.waitForSelector('.carte')
  return [app, page]
}
let [app, page] = await ouvrir()
const photo = (nom) => CAPTURES && page.screenshot({ path: path.join(CAPTURES, nom + '.png') })
const mission = async (id, n) => {
  if (await page.locator('[data-carte]').count()) await page.click('[data-carte]')
  await page.locator('.niveaux button').nth(2).click()
  await page.locator('.arret').nth(niveaux[2].lecons.findIndex((l) => l.id === id)).click()
  await page.locator('.barre button').nth(n + 1).click()
  // Python se recharge après un Stop : ce temps ne doit pas compter dans les délais.
  await page.waitForFunction(() => document.querySelector('[data-python]').textContent.includes('prêt'), null, { timeout: 30_000 })
}
const solution = (id, n) => lecons.find((l) => l.id === id).missions[n - 1].solution
const ecrire = async (code) => {
  await page.locator('.monaco textarea, .monaco .native-edit-context').first().focus()
  await page.keyboard.press('Control+A')
  // Collage sans passer par le presse-papiers du système, partagé entre les tests lancés en parallèle.
  await page.evaluate((t) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', t)
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, code)
}
const point = (x, y) => page.evaluate(([x, y]) => {
  const c = document.querySelector('.ecran canvas')
  return [...c.getContext('2d').getImageData((x * c.width) / 400, (y * c.height) / 300, 1, 1).data].slice(0, 3).join()
}, [x, y])
const attendrePoint = async (x, y, couleur) => {
  for (let i = 0; i < 80; i++) {
    if ((await point(x, y)) === couleur) return
    await page.waitForTimeout(50)
  }
  assert.fail(`(${x}, ${y}) vaut ${await point(x, y)} et non ${couleur}`)
}
const contient = (s, t) => page.waitForFunction(([s, t]) => document.querySelector(s)?.textContent.includes(t), [s, t])
const ok = (t) => console.log('ok -', t)

try {
  await page.evaluate((ids) => localStorage.setItem('pixel-python', JSON.stringify({ reussies: Object.fromEntries(ids.map((i) => [i, true])) })),
    niveaux.slice(0, 2).flatMap((n) => n.lecons).flatMap((l) => [1, 2, 3].map((i) => `${l.id}/${i}`)))
  await page.reload()

  await mission('fichiers', 1)
  await ecrire(solution('fichiers', 1))
  for (const jour of ['Lundi', 'Été']) {
    await page.click('[data-lancer]')
    await page.fill('.reponse', jour)
    await page.press('.reponse', 'Enter')
    await contient('.fichiers', jour)
  }
  await contient('.fichiers', 'Lundi\nÉté')
  await page.click('[data-verifier]')
  await page.waitForSelector('.bulle.gagne')
  assert.match(await page.textContent('.fichiers'), /Lundi\nÉté/)
  await page.waitForTimeout(500)
  await photo('n3-fichiers')
  ok('fichiers gardés, et intacts après une vérification')

  await mission('ecran', 3)
  await ecrire(solution('ecran', 3))
  await page.click('[data-verifier]')
  await page.waitForSelector('.bulle.gagne')
  await attendrePoint(25, 25, '0,0,128')
  await photo('n3-ecran')
  ok('écran')

  await mission('clavier', 1)
  await ecrire(solution('clavier', 1))
  await page.click('[data-lancer]')
  await attendrePoint(200, 150, '255,0,0')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await attendrePoint(240, 150, '255,0,0')
  await attendrePoint(200, 150, '255,255,255')
  await photo('n3-clavier')
  await page.click('.stop')
  await contient('.sortie', 'arrêté')
  ok('clavier, puis Stop')

  await mission('pixelart', 3)
  await ecrire(solution('pixelart', 3))
  await page.click('[data-lancer]')
  await attendrePoint(60, 20, '255,0,0')
  await contient('.sortie', 'terminé')
  await photo('n3-pixelart')
  ok('image lue dans un fichier')

  // Vraie horloge et vrai clavier : réaction d'environ 0,4 s, puis touche pendant le rouge.
  await mission('chrono', 3)
  await ecrire(solution('chrono', 3).replace('randint(1, 4)', '1'))
  await page.click('[data-lancer]')
  await attendrePoint(200, 150, '0,128,0')
  await page.waitForTimeout(400)
  await page.keyboard.press('Space')
  await contient('.sortie', 'terminé')
  const reaction = Number((await page.textContent('.sortie')).match(/[\d.]+/)?.[0])
  assert.ok(reaction > 0.35 && reaction < 1.5, `réaction mesurée : ${reaction}`)
  await page.click('[data-lancer]')
  await attendrePoint(200, 150, '255,0,0')
  await page.keyboard.press('Space')
  await contient('.sortie', 'Tricheur')
  ok(`chronomètre : réaction de ${reaction} s, et tricheur démasqué`)

  await mission('son', 1)
  await ecrire(solution('son', 1))
  const debut = performance.now()
  await page.click('[data-lancer]')
  await contient('.sortie', 'terminé')
  assert.ok(performance.now() - debut > 2300, 'les notes doivent durer')
  ok('son')

  await mission('labyrinthe', 3)
  await ecrire(solution('labyrinthe', 3))
  await page.click('[data-lancer]')
  await attendrePoint(60, 60, '255,0,0')
  await photo('n3-labyrinthe')
  for (const t of [...Array(4).fill('ArrowDown'), ...Array(7).fill('ArrowRight')]) {
    await page.keyboard.press(t)
    await page.waitForTimeout(40)
  }
  await contient('.sortie', 'Gagné en 11 pas')
  await page.waitForFunction(() => [...document.querySelectorAll('.fichiers pre')].some((p) => p.textContent === '11'))
  ok('labyrinthe gagné, record enregistré')

  await app.close()
  ;[app, page] = await ouvrir()
  await mission('fichiers', 1)
  await contient('.fichiers', 'Lundi\nÉté')
  ok('fichiers retrouvés après redémarrage')
  const d = page.locator('.fichiers details').filter({ hasText: 'journal.txt' })
  if (!(await d.getAttribute('open') !== null)) await d.locator('summary').click()
  await d.locator('button').click()
  await d.locator('button').click()
  await page.waitForFunction(() => !document.querySelector('.fichiers').textContent.includes('journal.txt'))
  ok('suppression confirmée en deux clics')
  assert.deepEqual(problemes, [])
  ok('aucune erreur dans la console')
} catch (e) {
  await photo('n3-echec')
  console.error('ÉCHEC', e, problemes)
  process.exitCode = 1
} finally {
  await app.close().catch(() => {})
  rmSync(profil, { recursive: true, force: true })
}
