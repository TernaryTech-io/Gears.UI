// Gears UI's code editor, on Monaco: an optional peer dependency, loaded the first time an editor
// is shown. Its own entry point, so apps that don't use it needn't install Monaco.
export { default as CodeEditor } from './components/gears/CodeEditor.vue'
export type { CodeCompletion } from './types'
