import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cabeza, archivos } from './scripts/seo-head.mjs'

// SEO/GEO: completa el <head> de index.html y agrega robots.txt, sitemap.xml, llms.txt y el manifest.
// El dominio sale de src/seo.js (o de la variable SITE_URL al compilar).
function seo() {
  let ssr = false
  return {
    name: 'seo',
    configResolved(c) { ssr = !!c.build.ssr },
    transformIndexHtml: (html) => html.replace('<!--seo-->', cabeza('inicio')),
    generateBundle() {
      if (ssr) return
      for (const [fileName, source] of Object.entries(archivos())) this.emitFile({ type: 'asset', fileName, source })
    },
  }
}

// base './' para que el build funcione desde cualquier carpeta (por ejemplo, una vista previa estática)
export default defineConfig({
  plugins: [react(), seo()],
  base: './',
})
