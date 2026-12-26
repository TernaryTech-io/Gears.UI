// Loads PDF.js (Mozilla, Apache-2.0) the first time a PdfViewer is shown, with its worker (which
// reads the PDF off the page's thread). The worker's address comes from the bundler (Vite's `?url`).
let loading: Promise<typeof import('pdfjs-dist')> | undefined

export const loadPdfJs = () => loading ??= Promise.all([
  import('pdfjs-dist'),
  import('pdfjs-dist/build/pdf.worker.min.mjs?url')
]).then(([pdfjs, worker]) => {
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  return pdfjs
})
