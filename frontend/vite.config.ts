import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// App 100 % estática: `npm run build` genera la carpeta `dist/` lista para subir.
export default defineConfig({
  // Carpeta base de publicación. En GitHub Pages el workflow define
  // BASE_PATH=/<repositorio>/; en local y Netlify queda en '/'.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  preview: {
    port: 4173,
  },
})
