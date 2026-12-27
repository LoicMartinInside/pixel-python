// Pilote l'application sur ce que le niveau 4 ajoute : touches maintenues et jeux animés.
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
const [app, page] = await ouvrir()
const photo = (nom) => CAPTURES && page.screenshot({ path: path.join(CAPTURES, nom + '.png') })
const mission = async (id, n) => {
  if (await page.locator('[data-carte]').count()) await page.click('[data-carte]')
  await page.locator('.niveaux button').nth(3).click()
  await page.locator('.arret').nth(niveaux[3].lecons.findIndex((l) => l.id === id)).click()
  await page.locator('.barre button').nth(n + 1).click()
  // Python se charge au départ et après chaque Stop, plus ou moins vite selon la machine :
  // ce temps ne doit pas compter dans les délais des jeux.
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
    niveaux.slice(0, 3).flatMap((n) => n.lecons).flatMap((l) => [1, 2, 3].map((i) => `${l.id}/${i}`)))
  await page.reload()

  // Position horizontale du centre de la raquette, lue sur l'écran.
  const raquette = () => page.evaluate(() => {
    const c = document.querySelector('.ecran canvas')
    const d = c.getContext('2d').getImageData(0, (276 * c.height) / 300, c.width, 1).data
    const xs = []
    for (let k = 0; k < c.width; k++) if (d[k * 4] < 60 && d[k * 4 + 2] > 90) xs.push((k * 400) / c.width)
    return xs.length ? Math.round((xs[0] + xs.at(-1)) / 2) : null
  })
  await mission('temps', 1)
  await ecrire(solution('temps', 1))
  await page.click('[data-lancer]')
  await attendrePoint(200, 276, '0,0,128')
  const depart = await raquette()
  await page.keyboard.down('ArrowRight')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowRight')
  await page.waitForTimeout(150)
  const arrivee = await raquette()
  assert.ok(arrivee > depart + 30, `la raquette doit glisser : ${depart} → ${arrivee}`)
  await page.waitForTimeout(300)
  assert.equal(await raquette(), arrivee, 'elle s’arrête quand on relâche')
  await page.keyboard.press('ArrowLeft')
  await page.waitForTimeout(150)
  assert.ok((await raquette()) < arrivee, 'un appui très bref compte aussi')
  await page.keyboard.down('ArrowLeft')
  await page.click('.stop')
  await contient('.sortie', 'arrêté')
  await page.keyboard.up('ArrowLeft')
  ok('touches maintenues, appui bref et Stop')

  await mission('casse-briques', 3)
  await ecrire(solution('casse-briques', 3).replace('pause(0.03)', 'pause(0.03)\n    images = images + 1').replace('vies = 3', 'vies = 3\nimages = 0\nimport time\ndebut = time.time()') + '\nprint("rythme", images / (time.time() - debut))')
  await page.click('[data-lancer]')
  await attendrePoint(25, 50, '255,165,0')
  await page.waitForTimeout(900)
  await photo('n4-casse-briques')
  // Une image sans mur ou sans raquette trahirait un dessin affiché à moitié.
  const coupees = await page.evaluate(() => new Promise((fini) => {
    const c = document.querySelector('.ecran canvas').getContext('2d')
    const w = c.canvas.width / 400
    let n = 0, vues = 0
    const voir = () => {
      const d = c.getImageData(175 * w, 45 * w, 1, 1).data
      if (d[2] > 200) n++
      if (++vues < 60) requestAnimationFrame(voir)
      else fini(n)
    }
    voir()
  }))
  assert.equal(coupees, 0, 'aucune image à moitié dessinée')
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => /rythme [\d.]+/.test(document.querySelector('.sortie').textContent), null, { timeout: 40_000 })
  await page.keyboard.up('ArrowLeft')
  const parSeconde = Number((await page.textContent('.sortie')).match(/rythme ([\d.]+)/)[1])
  assert.ok(parSeconde > 20, `trop lent : ${parSeconde.toFixed(1)} images par seconde`)
  assert.match(await page.textContent('.sortie'), /Perdu/)
  ok(`casse-briques fluide : ${parSeconde.toFixed(0)} images par seconde`)

  await mission('serpent', 3)
  await ecrire(solution('serpent', 3))
  await page.click('[data-verifier]')
  await page.waitForSelector('.bulle.gagne')
  await page.click('[data-lancer]')
  await page.waitForTimeout(500)
  await photo('n4-serpent')
  await contient('.sortie', 'Perdu')
  ok('serpent')

  // Deux joueurs appuient en même temps, avec de vraies touches.
  await mission('duel', 1)
  await ecrire(solution('duel', 1))
  await page.click('[data-lancer]')
  await attendrePoint(15, 150, '0,0,128')
  await page.keyboard.down('s')
  await page.keyboard.down('ArrowUp')
  await page.waitForTimeout(1500)
  await page.keyboard.up('s')
  await page.keyboard.up('ArrowUp')
  await attendrePoint(15, 290, '0,0,128')
  await attendrePoint(385, 10, '220,20,60')
  await page.click('.stop')
  ok('duel : deux touches en même temps')

  // Un appui de 200 ms sur p dure plusieurs images : la pause ne doit basculer qu'une fois.
  await mission('ecrans', 3)
  await ecrire(solution('ecrans', 3))
  await page.click('[data-lancer]')
  await page.waitForTimeout(700)
  const image = () => page.evaluate(() => document.querySelector('.ecran canvas').toDataURL())
  const appuyerP = () => page.keyboard.press('p', { delay: 200 })
  await appuyerP()
  await page.waitForTimeout(150)
  const figee = await image()
  await photo('n4-pause')
  await page.waitForTimeout(400)
  assert.equal(await image(), figee, 'la balle reste arrêtée pendant la pause')
  await appuyerP()
  await page.waitForTimeout(300)
  assert.notEqual(await image(), figee, 'la balle repart')
  await page.click('.stop')
  ok('pause avec un appui long')

  await mission('defilement', 3)
  await ecrire(solution('defilement', 3))
  await page.click('[data-lancer]')
  await page.waitForTimeout(900)
  await photo('n4-coureur')
  await contient('.sortie', 'Perdu')
  ok('coureur du désert')

  assert.deepEqual(problemes, [])
  ok('aucune erreur dans la console')
} catch (e) {
  console.error('ÉCHEC', e, problemes)
  await photo('n4-echec')?.catch(() => {})
  process.exitCode = 1
} finally {
  await app.close().catch(() => {})
  rmSync(profil, { recursive: true, force: true })
}
