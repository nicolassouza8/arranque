import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' + HashRouter = funciona em qualquer subpasta do GitHub Pages
// (https://usuario.github.io/nome-do-repo/) sem configurar nada.
export default defineConfig({
  base: './',
  plugins: [react()],
  // o TensorFlow.js (~1.9 MB) só é baixado quando existe modelo de câmbio publicado
  build: { chunkSizeWarningLimit: 2000 },
});
