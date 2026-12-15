import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// Los Términos también tienen su propia URL (/terminos/), además de #terminos
const pagina = /\/terminos\/?$/.test(window.location.pathname) ? 'terminos' : undefined

createRoot(document.getElementById('root')).render(<App pagina={pagina} />)
