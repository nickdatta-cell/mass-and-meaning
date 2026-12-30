import { defineConfig } from 'vite'
export default defineConfig({
  appType: 'spa',
  server: { host: '127.0.0.1', port: 5173 },
  build: { target: 'es2022', chunkSizeWarningLimit: 900, sourcemap: false, rollupOptions: { input: { main: 'index.html', fold: 'fold/index.html', soon: 'soon/index.html' } } },
})
