import { defineConfig } from 'vite';
// Nombres fijos para imágenes y sonidos: al publicar de nuevo solo cambian index.html y juego.js.
export default defineConfig({
  base: './', server: { host: true },
  build: {
    target: 'chrome80', cssTarget: 'chrome80', chunkSizeWarningLimit: 2500,
    assetsInlineLimit: (ruta) => ruta.includes('/arte/'),
    rolldownOptions: { output: { codeSplitting: false, entryFileNames: 'juego.js', assetFileNames: (a) => (/\.(mp3)$/.test(a.names[0]) ? 's/' : /\.webp$/.test(a.names[0]) ? 'i/' : '') + '[name][extname]' } },
  },
});
