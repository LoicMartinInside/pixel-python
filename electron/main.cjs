// Fenêtre de l'application. La page est servie par un protocole interne « app:// »
// (et non file://) pour obtenir l'isolation nécessaire à SharedArrayBuffer,
// dont dépend input() en Python.
const { app, BrowserWindow, Menu, protocol, session } = require('electron')
const { readFile } = require('node:fs/promises')
const path = require('node:path')

const RACINE = path.join(__dirname, '..', 'dist')
const PAGE = 'app://pixel/index.html'
const PAGE_DEMO = PAGE + '?demo' // tous les niveaux ouverts, progression à part
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
}
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
].join('; ')
// L'ouvrier JavaScript exécute les programmes de l'enfant : lui seul a droit à « unsafe-eval »,
// et en échange il ne peut joindre aucune adresse.
const CSP_JAVASCRIPT = "default-src 'none'; script-src 'self' 'unsafe-eval'"
const estOuvrierJavascript = (fichier) => /^ouvrier-javascript-[\w-]+\.js$/.test(path.basename(fichier))

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

async function servir(requete) {
  const { pathname } = new URL(requete.url)
  const fichier = path.normalize(path.join(RACINE, decodeURIComponent(pathname)))
  if (!fichier.startsWith(RACINE + path.sep)) return new Response('Interdit', { status: 403 })
  try {
    return new Response(await readFile(fichier), {
      headers: {
        'Content-Type': TYPES[path.extname(fichier)] ?? 'application/octet-stream',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Embedder-Policy': 'require-corp',
        'Content-Security-Policy': estOuvrierJavascript(fichier) ? CSP_JAVASCRIPT : CSP,
      },
    })
  } catch {
    return new Response('Introuvable', { status: 404 })
  }
}

function ouvrir() {
  const fenetre = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    show: false,
    backgroundColor: '#dff0f5',
    icon: path.join(__dirname, 'icone.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  // L'application n'ouvre jamais de page extérieure.
  fenetre.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  fenetre.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://pixel/')) e.preventDefault()
  })
  // Ctrl+Maj+D : entre dans le mode démonstration ou en sort. F11 : plein écran ; Ctrl + / - / 0 : taille du texte.
  fenetre.webContents.on('before-input-event', (e, touche) => {
    if (touche.type !== 'keyDown') return
    const wc = fenetre.webContents
    if (touche.control && touche.shift && !touche.alt && touche.key.toLowerCase() === 'd') {
      if (!touche.isAutoRepeat) fenetre.loadURL(wc.getURL().includes('?demo') ? PAGE : PAGE_DEMO)
    } else if (touche.key === 'F11') fenetre.setFullScreen(!fenetre.isFullScreen())
    else if (touche.control && !touche.alt && (touche.key === '+' || touche.key === '='))
      wc.setZoomLevel(Math.min(wc.getZoomLevel() + 0.5, 3))
    else if (touche.control && !touche.alt && touche.key === '-')
      wc.setZoomLevel(Math.max(wc.getZoomLevel() - 0.5, -2))
    else if (touche.control && !touche.alt && touche.key === '0') wc.setZoomLevel(0)
    else return
    e.preventDefault()
  })
  fenetre.once('ready-to-show', () => fenetre.show())
  fenetre.loadURL(process.argv.includes('--demo') ? PAGE_DEMO : PAGE)
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', (_e, options) => {
    const [f] = BrowserWindow.getAllWindows()
    if (f?.isMinimized()) f.restore()
    f?.focus()
    if (options.includes('--demo')) f?.loadURL(PAGE_DEMO)
  })
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null)
    protocol.handle('app', servir)
    session.defaultSession.setPermissionRequestHandler((_wc, _p, repondre) => repondre(false))
    ouvrir()
  })
  app.on('window-all-closed', () => app.quit())
}
