// Démarre l'application comme le ferait un utilisateur (bac à sable compris), puis pilote sa page.
// On n'utilise pas _electron.launch de Playwright : il retient le démarrage d'Electron et se bloque
// parfois, et il désactive le bac à sable sous Linux.
import { spawn } from 'node:child_process'
import path from 'node:path'
import { chromium } from 'playwright-core'
import electron from 'electron'

const delai = (ms, message) => new Promise((_, non) => setTimeout(() => non(new Error(message)), ms).unref())

// Se connecter pendant le chargement de la page peut bloquer Playwright : on attend qu'elle soit affichée.
async function pageAffichee(ws) {
  const liste = `http://${new URL(ws).host}/json`
  for (const debut = performance.now(); performance.now() - debut < 45_000;) {
    const pages = await fetch(liste).then((r) => r.json()).catch(() => [])
    if (pages.some((p) => p.type === 'page' && p.title === 'Pixel Python')) return
    await new Promise((ok) => setTimeout(ok, 100))
  }
  throw new Error('la page ne s’est pas affichée en 45 s')
}

export async function lancerApp(profil, ...options) {
  const { APP } = process.env
  const args = [...(APP ? [] : [path.resolve(import.meta.dirname, '..')]), `--user-data-dir=${profil}`, '--remote-debugging-port=0', ...options]
  const processus = spawn(APP ?? electron, args, { stdio: ['ignore', 'ignore', 'pipe'] })
  let journal = ''
  const sorti = new Promise((ok) => processus.once('exit', ok))
  const adresse = new Promise((ok, non) => {
    processus.stderr.on('data', (d) => {
      journal = (journal + d).slice(-8000)
      const m = journal.match(/DevTools listening on (ws:\S+)\s/)
      if (m) ok(m[1])
    })
    processus.once('error', non)
    sorti.then((code) => non(new Error(`application arrêtée au démarrage (code ${code})\n${journal}`)))
  })
  let navigateur, page
  try {
    const ws = await Promise.race([adresse, delai(45_000, 'pas de démarrage en 45 s')])
    await pageAffichee(ws)
    navigateur = await chromium.connectOverCDP(ws)
    const contexte = navigateur.contexts()[0]
    page = contexte.pages()[0] ?? (await contexte.waitForEvent('page', { timeout: 20_000 }))
  } catch (e) {
    processus.kill()
    throw new Error(`${e.message}\n${journal}`)
  }
  return {
    page,
    // Exécute du code dans le processus principal (demande l'option --inspect=0).
    async principal(code) {
      const ws = new WebSocket(journal.match(/Debugger listening on (ws:\S+)/)[1])
      await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = non })
      const reponse = new Promise((ok) => { ws.onmessage = (m) => ok(JSON.parse(m.data)) })
      const expression = `{ const { BrowserWindow } = process.getBuiltinModule('module').createRequire(process.execPath)('electron'); ${code} }`
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression } }))
      const { result } = await reponse
      ws.close()
      if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
    },
    sorti: (ms) => Promise.race([sorti, delai(ms, 'l’application ne s’est pas fermée')]),
    // Ferme la fenêtre, comme la croix ; en dernier recours, arrête le programme.
    async fermer() {
      if (processus.exitCode !== null || processus.signalCode !== null) return
      await page.evaluate(() => setTimeout(() => window.close())).catch(() => {})
      await Promise.race([sorti, delai(8000, 'fermeture trop longue')]).catch(() => { processus.kill('SIGKILL'); return sorti })
      await navigateur.close().catch(() => {})
    },
  }
}
