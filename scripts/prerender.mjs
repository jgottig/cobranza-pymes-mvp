// Después de `vite build`: escribe el contenido ya renderizado en dist/index.html
// y crea dist/terminos/index.html (los Términos con su propia URL).
import fs from 'node:fs'
import { render } from '../.ssr/prerender.js'
import { cabeza } from './seo-head.mjs'

const dist = new URL('../dist/', import.meta.url)
const base = fs.readFileSync(new URL('index.html', dist), 'utf8')
if (!base.includes('<!--app-->') || !base.includes('<!--seo:fin-->')) throw new Error('index.html sin marcas de prerender')

const inicio = base.replace('<!--app-->', render('inicio'))
fs.writeFileSync(new URL('index.html', dist), inicio)

const terminos = base
  .replace(/<!--seo:inicio-->[\s\S]*<!--seo:fin-->/, cabeza('terminos'))
  .replace(/(href|src)="\.\/(assets\/)/g, '$1="../$2')
  .replace('<!--app-->', render('terminos'))
fs.mkdirSync(new URL('terminos/', dist), { recursive: true })
fs.writeFileSync(new URL('terminos/index.html', dist), terminos)
console.log('prerender: index.html y terminos/index.html listos')
