import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// Los Términos (/terminos/, además de #terminos) y las guías (/guias/ y /guias/<slug>/) tienen su propia URL
const ruta = window.location.pathname
const guia = ruta.match(/\/guias\/([a-z0-9-]+)\/?(index\.html)?$/)
const pagina = /\/terminos\/?(index\.html)?$/.test(ruta) ? 'terminos'
  : guia ? 'guia:' + guia[1]
  : /\/guias\/?(index\.html)?$/.test(ruta) ? 'guias'
  : undefined

createRoot(document.getElementById('root')).render(<App pagina={pagina} />)
