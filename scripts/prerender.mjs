// Después de `vite build`: escribe el contenido ya renderizado en dist/index.html
// y crea una carpeta con su index.html para cada página con URL propia
// (/terminos/, /guias/ y /guias/<slug>/), para que buscadores e IAs lean todo sin JavaScript.
import fs from 'node:fs'
import { render } from '../.ssr/prerender.js'
import { cabeza, datosPagina, PAGINAS } from './seo-head.mjs'

const dist = new URL('../dist/', import.meta.url)
const base = fs.readFileSync(new URL('index.html', dist), 'utf8')
if (!base.includes('<!--app-->') || !base.includes('<!--seo:fin-->')) throw new Error('index.html sin marcas de prerender')

fs.writeFileSync(new URL('index.html', dist), base.replace('<!--app-->', render('inicio')))

for (const pagina of PAGINAS) {
  const { raiz } = datosPagina(pagina)
  const carpeta = pagina === 'terminos' ? 'terminos/' : pagina === 'guias' ? 'guias/' : 'guias/' + pagina.slice(5) + '/'
  const html = base
    .replace(/<!--seo:inicio-->[\s\S]*<!--seo:fin-->/, () => cabeza(pagina))
    .replace(/(href|src)="\.\/(assets\/)/g, `$1="${raiz}$2`)
    .replace('<!--app-->', () => render(pagina))
  fs.mkdirSync(new URL(carpeta, dist), { recursive: true })
  fs.writeFileSync(new URL(carpeta + 'index.html', dist), html)
}
console.log('prerender: index.html y ' + PAGINAS.length + ' páginas más listas')
