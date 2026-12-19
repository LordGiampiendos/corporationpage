import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,   // stessa porta del vecchio `npm start` di CRA
    open: true,
  },
  build: {
    outDir: 'build',   // mantiene la cartella di output di prima (al posto di 'dist')
  },
});
