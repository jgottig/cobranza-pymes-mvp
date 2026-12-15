// Solo para el build: genera el HTML de las páginas para que buscadores y asistentes de IA
// lean el contenido sin ejecutar JavaScript. Lo usa scripts/prerender.mjs.
import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export const render = (pagina) => renderToString(<App pagina={pagina} />)
