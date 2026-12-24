import { defineConfig } from 'vite'
// Offline build: one HTML file that runs from file:// (double-click). See scripts/standalone.mjs.
export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'dist-offline', emptyOutDir: true, target: 'es2020', cssCodeSplit: false, modulePreload: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } },
  },
})
