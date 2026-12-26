import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// `npm run dev` serves the preview site (preview/), which uses the library the way an app does:
// through `@ternarytech-io/gears-ui`. `npm run build` builds the site into dist/.
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    // The package's entry points, as package.json `exports` names them.
    alias: [
      { find: /^@ternarytech-io\/gears-ui$/, replacement: fileURLToPath(new URL('./src/index.ts', import.meta.url)) },
      { find: /^@ternarytech-io\/gears-ui\/styles\.css$/, replacement: fileURLToPath(new URL('./src/styles/gears.css', import.meta.url)) },
      { find: /^@ternarytech-io\/gears-ui\/fonts\.css$/, replacement: fileURLToPath(new URL('./src/styles/fonts.css', import.meta.url)) },
      { find: /^@ternarytech-io\/gears-ui\/code-editor$/, replacement: fileURLToPath(new URL('./src/code-editor.ts', import.meta.url)) },
      { find: /^@ternarytech-io\/gears-ui\/viewers$/, replacement: fileURLToPath(new URL('./src/viewers.ts', import.meta.url)) }
    ]
  },
  server: { port: 5175 }
})
