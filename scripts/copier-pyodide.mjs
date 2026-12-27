// Copie l'interpréteur Python (WebAssembly) dans public/ pour qu'il soit livré avec l'application.
import { cpSync, mkdirSync } from 'node:fs'
const racine = new URL('..', import.meta.url)
const cible = new URL('public/pyodide/', racine)
mkdirSync(cible, { recursive: true })
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'])
  cpSync(new URL(`node_modules/pyodide/${f}`, racine), new URL(f, cible))
