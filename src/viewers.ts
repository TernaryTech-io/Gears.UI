// Gears UI's file viewers: PdfViewer (PDF.js), FileView and FileViewer (also docx-preview for Word,
// ExcelJS for Excel and markdown-it for Markdown). These libraries are optional peer dependencies,
// each loaded the first time a file of its kind is shown; this is their own entry point, so apps
// that don't show files needn't install them.
export { default as PdfViewer } from './components/gears/PdfViewer.vue'
export { default as FileView } from './components/gears/FileView.vue'
export { default as FileViewer } from './components/gears/FileViewer.vue'
export { sizeText, viewerKind, type ViewerKind } from './lib/viewers'
export type { PdfZoom } from './components/gears/PdfViewer.vue'
export type { ViewerFile } from './types'
