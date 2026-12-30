// Réunit les licences des composants livrés avec l'application dans public/LICENCES-TIERCES.txt.
// Les textes viennent des paquets npm ou, quand ceux-ci ne les contiennent pas, du dossier licences/.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const racine = new URL('..', import.meta.url)
const lire = (f) => readFileSync(new URL(f, racine), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trim()
const version = (p) => JSON.parse(lire(`node_modules/${p}/package.json`)).version

// Les textes de licences/ ont été relevés pour ces versions. Après une mise à jour, les revérifier
// (cpython/Makefile et Makefile.envs de Pyodide), puis changer le numéro ici.
export const RELEVE = { pyodide: '314.0.8', 'monaco-editor': '0.58.0' }

const npm = (p, ...f) => f.map((n) => `node_modules/${p}/${n}`)
const PYODIDE = 'https://github.com/pyodide/pyodide/tree/314.0.8'

// [nom, licence, adresse, fichiers, remarque]
export const COMPOSANTS = [
  ['Monaco Editor', 'MIT', 'https://github.com/microsoft/monaco-editor', npm('monaco-editor', 'LICENSE', 'ThirdPartyNotices.txt')],
  ['Codicons (icônes de Monaco)', 'CC BY 4.0, code sous MIT', 'https://github.com/microsoft/vscode-codicons', ['licences/codicons.txt', 'licences/codicons-code.txt'], 'Copyright (c) Microsoft Corporation. Police livrée sans modification.'],
  ['Acorn', 'MIT', 'https://github.com/acornjs/acorn', npm('acorn', 'LICENSE')],
  ['DOMPurify', 'Apache 2.0 ou MPL 2.0', 'https://github.com/cure53/DOMPurify', npm('dompurify', 'LICENSE'), '(c) Cure53 and other contributors. Utilisé ici sous Apache 2.0.'],
  ['Marked', 'MIT', 'https://github.com/markedjs/marked', npm('marked', 'LICENSE.md')],
  ['@vscode/diff', 'MIT', 'https://www.npmjs.com/package/@vscode/diff', npm('@vscode/diff', 'LICENSE')],
  ['Vite (code de chargement)', 'MIT', 'https://github.com/vitejs/vite', npm('vite', 'LICENSE.md')],
  ['Baloo 2', 'OFL 1.1', 'https://github.com/EkType/Baloo2', npm('@fontsource/baloo-2', 'LICENSE')],
  ['Atkinson Hyperlegible', 'OFL 1.1', 'https://fontsource.org/fonts/atkinson-hyperlegible', npm('@fontsource/atkinson-hyperlegible', 'LICENSE')],
  ['JetBrains Mono', 'OFL 1.1', 'https://github.com/JetBrains/JetBrainsMono', npm('@fontsource/jetbrains-mono', 'LICENSE')],
  ['Pyodide et hiwire', 'MPL 2.0', PYODIDE, ['licences/mpl-2.0.txt'], `Livrés sans modification. Code source de Pyodide : ${PYODIDE}\nCode source de hiwire : https://github.com/pyodide/hiwire/tree/6a1e67280a15d929ebeceee54a6358c9c8d5f697`],
  ['Stackframe (dans Pyodide)', 'MIT', PYODIDE, ['licences/stackframe.txt']],
  ['Python 3.14.2', 'PSF 2.0', 'https://github.com/python/cpython/tree/v3.14.2', ['licences/python.txt', 'licences/python-composants.rst'], 'Modifié par le projet Pyodide (dossier cpython/patches de son code source). Le second texte couvre les composants inclus dans Python, dont Expat et libmpdec.'],
  ['HACL* (dans Python)', 'MIT', 'https://github.com/hacl-star/hacl-star', ['licences/hacl.txt']],
  ['libffi', 'MIT', 'https://github.com/libffi/libffi', ['licences/libffi.txt']],
  ['zlib 1.3.1', 'zlib', 'https://github.com/madler/zlib', ['licences/zlib.txt']],
  ['bzip2 1.0.6', 'bzip2', 'https://github.com/emscripten-ports/bzip2', ['licences/bzip2.txt']],
  ['Zstandard 1.5.7', 'BSD', 'https://github.com/facebook/zstd', ['licences/zstd.txt']],
  ['liblzma (XZ Utils 5.2.2)', 'domaine public', 'https://github.com/xz-mirror/xz', ['licences/liblzma.txt'], 'Seule la bibliothèque liblzma est utilisée.'],
  ['SQLite 3.39.0', 'domaine public', 'https://www.sqlite.org/copyright.html', [], 'Aucun texte de licence : les auteurs ont placé SQLite dans le domaine public.'],
  ['Emscripten 5.0.3', 'MIT ou NCSA', 'https://github.com/emscripten-core/emscripten', ['licences/emscripten.txt']],
  ['musl (dans Emscripten)', 'MIT', 'https://musl.libc.org', ['licences/musl.txt']],
  ['LLVM : compiler-rt et libc++ (dans Emscripten)', 'Apache 2.0 avec exceptions LLVM', 'https://llvm.org', ['licences/compiler-rt.txt', 'licences/libcxx.txt']],
]

export function assembler() {
  for (const [p, attendue] of Object.entries(RELEVE))
    if (version(p) !== attendue) throw new Error(`${p} est passé de ${attendue} à ${version(p)} : revérifier les licences (scripts/licences.mjs)`)
  const trait = '='.repeat(78)
  return [
    'LICENCES DES COMPOSANTS TIERS DE PIXEL PYTHON',
    'Pixel Python est sous CC0 1.0. Les composants ci-dessous gardent leur propre licence.\nCelles d’Electron et de Chromium sont dans LICENSE.electron.txt et LICENSES.chromium.html,\nà côté de l’application.',
    COMPOSANTS.map(([nom, licence]) => `- ${nom} : ${licence}`).join('\n'),
    ...COMPOSANTS.map(([nom, licence, adresse, fichiers, remarque]) =>
      [`${trait}\n${nom}\nLicence : ${licence}\n${adresse}${remarque ? `\n${remarque}` : ''}\n${trait}`, ...fichiers.map(lire)].join('\n\n')),
  ].join('\n\n') + '\n'
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  writeFileSync(new URL('public/LICENCES-TIERCES.txt', racine), assembler())
