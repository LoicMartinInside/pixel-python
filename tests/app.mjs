// Lance les tests de l'application l'un après l'autre, sans s'arrêter au premier échec.
// Dans GitHub Actions, la fin de la sortie d'un test en échec devient une annotation.
// (WebSocket : option nécessaire avec Node 20, sans effet ensuite.)
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const TESTS = ['app.test', 'niveau3.app', 'niveau4.app', 'demo.app', 'carnet.app', 'javascript.app']
let echecs = 0
for (const t of TESTS) {
  const r = spawnSync(process.execPath, ['--experimental-websocket', path.join(import.meta.dirname, t + '.mjs')], { encoding: 'utf8', timeout: 240_000 })
  const sortie = (r.stdout ?? '') + (r.stderr ?? '')
  console.log(`── ${t}\n${sortie}`)
  if (r.status === 0) continue
  echecs++
  if (process.env.GITHUB_ACTIONS) {
    const fin = sortie.slice(-3500).replaceAll('%', '%25').replaceAll('\r', '').replaceAll('\n', '%0A')
    console.log(`::error title=${t} (${process.platform}, code ${r.status ?? r.signal})::${fin}`)
  }
}
console.log(echecs ? `${echecs} test(s) en échec` : 'Tous les tests de l’application passent.')
process.exitCode = echecs ? 1 : 0
