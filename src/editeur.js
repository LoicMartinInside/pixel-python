import * as monaco from 'monaco-editor/editor/editor.api.js'
import 'monaco-editor/languages/definitions/python/register.js'
import 'monaco-editor/features/suggest/register.js'
import 'monaco-editor/features/snippet/register.js'
import 'monaco-editor/features/hover/register.js'
import 'monaco-editor/features/bracketMatching/register.js'
import 'monaco-editor/features/clipboard/register.js'
import 'monaco-editor/features/comment/register.js'
import 'monaco-editor/features/find/register.js'
import 'monaco-editor/features/linesOperations/register.js'
import 'monaco-editor/features/wordOperations/register.js'
import 'monaco-editor/features/indentation/register.js'
import { AIDE } from './mots.js'
import OuvrierEditeur from 'monaco-editor/editor/editor.worker.js?worker'

self.MonacoEnvironment = { getWorker: () => new OuvrierEditeur() }

monaco.languages.registerCompletionItemProvider('python', {
  provideCompletionItems(modele, position) {
    const mot = modele.getWordUntilPosition(position)
    const avant = modele.getLineContent(position.lineNumber).slice(0, mot.startColumn - 1)
    if (avant.includes('#') || (avant.match(/"/g) ?? []).length % 2) return { suggestions: [] }
    const range = {
      startLineNumber: position.lineNumber, endLineNumber: position.lineNumber,
      startColumn: mot.startColumn, endColumn: mot.endColumn,
    }
    const connus = new Set(AIDE.map(([m]) => m))
    const variables = new Set([...modele.getValue().matchAll(/^\s*([^\W\d]\w*)\s*=[^=]/gmu)].map((m) => m[1]))
    return {
      suggestions: [
        ...AIDE.map(([label, insertText, documentation]) => ({
          label, insertText, documentation, range,
          detail: documentation,
          kind: monaco.languages.CompletionItemKind.Function,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        })),
        ...[...variables].filter((v) => !connus.has(v)).map((v) => ({
          label: v, insertText: v, range, detail: 'ta variable',
          kind: monaco.languages.CompletionItemKind.Variable,
        })),
      ],
    }
  },
})
monaco.languages.registerHoverProvider('python', {
  provideHover(modele, position) {
    const mot = modele.getWordAtPosition(position)?.word
    const aide = AIDE.find(([m]) => m === mot)
    return aide && { contents: [{ value: aide[2] }] }
  },
})

monaco.editor.defineTheme('pixel', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: '', foreground: 'e8eefc' },
    { token: 'comment', foreground: '8c9cc0', fontStyle: 'italic' },
    { token: 'string', foreground: '8fe3c8' },
    { token: 'number', foreground: 'ffc42e' },
    { token: 'keyword', foreground: 'ff9c8f' },
  ],
  colors: {
    'editor.background': '#1a2747',
    'editor.lineHighlightBackground': '#22335c',
    'editorLineNumber.foreground': '#6d7fa8',
    'editorLineNumber.activeForeground': '#ffffff',
    'editorCursor.foreground': '#ffc42e',
    'editor.selectionBackground': '#3b5490',
  },
})

export function creerEditeur(conteneur, { code, surChangement, surLancer }) {
  const editeur = monaco.editor.create(conteneur, {
    value: code,
    language: 'python',
    theme: 'pixel',
    fontFamily: "'JetBrains Mono', monospace",
    fontLigatures: false,
    fontSize: 19,
    lineHeight: 30,
    minimap: { enabled: false },
    automaticLayout: true,
    scrollBeyondLastLine: false,
    padding: { top: 14, bottom: 14 },
    tabSize: 4,
    insertSpaces: true,
    detectIndentation: false,
    lineNumbersMinChars: 3,
    folding: false,
    contextmenu: false,
    wordBasedSuggestions: 'off',
    acceptSuggestionOnEnter: 'off', // Entrée doit toujours aller à la ligne
    suggest: { showStatusBar: false, preview: false },
    unicodeHighlight: { ambiguousCharacters: false },
    renderLineHighlight: 'all',
    guides: { indentation: true },
    ariaLabel: 'Éditeur de programme Python',
  })
  const modele = editeur.getModel()
  modele.setEOL(monaco.editor.EndOfLineSequence.LF)
  const marques = editeur.createDecorationsCollection()
  editeur.onDidChangeModelContent(() => {
    marques.clear()
    monaco.editor.setModelMarkers(modele, 'python', [])
    surChangement(editeur.getValue())
  })
  editeur.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, surLancer)
  editeur.addCommand(monaco.KeyCode.F5, surLancer)
  document.fonts.ready.then(() => monaco.editor.remeasureFonts())

  return {
    code: () => editeur.getValue(),
    focus: () => editeur.focus(),
    // Passe par une modification annulable : Ctrl+Z rend l'ancien programme.
    remplacer(texte) {
      editeur.pushUndoStop()
      editeur.executeEdits('pixel', [{ range: modele.getFullModelRange(), text: texte }])
      editeur.pushUndoStop()
      editeur.focus()
    },
    montrerErreur({ ligne, explication }) {
      if (!ligne || ligne > modele.getLineCount()) return
      const texte = modele.getLineContent(ligne)
      const debut = texte.length - texte.trimStart().length + 1
      monaco.editor.setModelMarkers(modele, 'python', [{
        severity: monaco.MarkerSeverity.Error, message: explication,
        startLineNumber: ligne, endLineNumber: ligne, startColumn: debut, endColumn: Math.max(texte.length + 1, debut + 1),
      }])
      marques.set([{ range: new monaco.Range(ligne, 1, ligne, 1), options: { isWholeLine: true, className: 'ligne-erreur' } }])
      editeur.revealLineInCenterIfOutsideViewport(ligne)
    },
    fermer() {
      editeur.dispose()
      modele.dispose()
    },
  }
}
