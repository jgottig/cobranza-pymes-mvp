import React from 'react'
import { GUIAS, GUIAS_INDICE, guiaPorSlug } from './guias.js'
import { linkAgenda } from './seo.js'

// Convierte **negrita** y [texto](/ruta/) en elementos. Las rutas internas se arman desde la raíz
// relativa de la página (raiz), para que el sitio funcione también desde una carpeta de vista previa.
function Texto({ t, raiz }) {
  const partes = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(\/([^)]*)\)/g
  let ultimo = 0
  let m
  while ((m = re.exec(t))) {
    if (m.index > ultimo) partes.push(t.slice(ultimo, m.index))
    partes.push(m[1] ? <b key={m.index}>{m[1]}</b> : <a key={m.index} href={raiz + m[3]}>{m[2]}</a>)
    ultimo = re.lastIndex
  }
  if (ultimo < t.length) partes.push(t.slice(ultimo))
  return <>{partes}</>
}

export function GuiasIndice({ raiz = '../' }) {
  return (
    <article className="sec guia">
      <div className="ancho angosto">
        <nav className="migas chico" aria-label="Ubicación"><a href={raiz}>Inicio</a> › Guías</nav>
        <h1 className="titulo">{GUIAS_INDICE.h1}</h1>
        <p className="sub">{GUIAS_INDICE.descripcion}</p>
        <ListaGuias raiz={raiz} />
      </div>
    </article>
  )
}

export function ListaGuias({ raiz = '' }) {
  return (
    <ul className="lista-guias">
      {GUIAS.map((g) => (
        <li key={g.slug}>
          <a href={`${raiz}guias/${g.slug}/`}><b>{g.h1}</b></a>
          <span>{g.descripcion}</span>
        </li>
      ))}
    </ul>
  )
}

export function Guia({ slug, raiz = '../../' }) {
  const g = guiaPorSlug(slug)
  if (!g) return null
  return (
    <article className="sec guia">
      <div className="ancho angosto">
        <nav className="migas chico" aria-label="Ubicación"><a href={raiz}>Inicio</a> › <a href={raiz + 'guias/'}>Guías</a></nav>
        <h1 className="titulo">{g.h1}</h1>
        <p className="guia-resumen"><Texto t={g.resumen} raiz={raiz} /></p>
        {g.bloques.map((b, i) => {
          if (b[0] === 'h2') return <h2 key={i}>{b[1]}</h2>
          if (b[0] === 'p') return <p key={i}><Texto t={b[1]} raiz={raiz} /></p>
          if (b[0] === 'ul') return <ul key={i}>{b[1].map((x) => <li key={x}><Texto t={x} raiz={raiz} /></li>)}</ul>
          if (b[0] === 'ol') return <ol key={i}>{b[1].map((x) => <li key={x}><Texto t={x} raiz={raiz} /></li>)}</ol>
          if (b[0] === 'modelo') return (
            <figure key={i} className="modelo">
              <figcaption>{b[1]}</figcaption>
              <pre>{b[2]}</pre>
            </figure>
          )
          return null
        })}
        <div className="guia-cta">
          <p><b>¿Preferís que lo hagamos por vos?</b> Pagás 2,5% solo de lo que se cobra, sin abono.</p>
          <div className="acciones chica">
            <a className="boton negro-b" {...linkAgenda}>Agendá 15 minutos</a>
            <a className="boton linea-n" href={raiz}>Ver cómo funciona</a>
          </div>
        </div>
        <h2>Otras guías</h2>
        <ul className="lista-guias">
          {GUIAS.filter((o) => o.slug !== slug).map((o) => (
            <li key={o.slug}><a href={`${raiz}guias/${o.slug}/`}><b>{o.h1}</b></a><span>{o.descripcion}</span></li>
          ))}
        </ul>
        <p className="chico">Actualizado en diciembre de 2026. Esta guía es información general y no reemplaza el asesoramiento legal o contable.</p>
      </div>
    </article>
  )
}
