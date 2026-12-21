import React, { useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, HISTORIA, PCT, pesos, rellenar } from './data.js'
import { CargaFacturas } from './Carga.jsx'
import Alta from './Alta.jsx'
import Panel from './Panel.jsx'
import Terminos from './Terminos.jsx'
import { Guia, GuiasIndice, ListaGuias } from './Guias.jsx'
import { GUIAS_INDICE, guiaPorSlug } from './guias.js'
import { AGENDA_URL, FAQ, TITULOS, linkAgenda } from './seo.js'

const BASE = import.meta.env.BASE_URL

const VISTAS = { '#empezar': 'alta', '#panel': 'panel', '#terminos': 'terminos' }
// El alta (#empezar) sigue en el código pero no tiene links: primero coordinamos una reunión.
// pagina: 'terminos' (/terminos/), 'guias' (/guias/) o 'guia:<slug>' (/guias/<slug>/) cuando se abre esa URL propia
const vistaActual = (pagina) => (typeof window !== 'undefined' && VISTAS[window.location.hash]) || pagina || 'inicio'

// Ruta relativa a la raíz del sitio desde cada página
const raizDe = (pagina) => (!pagina || pagina === 'inicio' ? '' : pagina.startsWith('guia:') ? '../../' : '../')

const tituloDe = (vista) => {
  if (vista === 'guias') return GUIAS_INDICE.titulo
  if (vista.startsWith('guia:')) return guiaPorSlug(vista.slice(5))?.titulo || TITULOS.inicio
  return TITULOS[vista] || TITULOS.inicio
}

export default function App({ pagina }) {
  const [vista, setVista] = useState(vistaActual(pagina))
  useEffect(() => { document.title = tituloDe(vista) }, [vista])
  useEffect(() => {
    const cambio = () => {
      const ahora = vistaActual(pagina)
      setVista((antes) => {
        if (antes !== ahora) {
          // Al cambiar de vista, ir a la sección pedida (por ejemplo #agenda) o arriba de todo
          const id = window.location.hash.slice(1)
          setTimeout(() => (ahora === 'inicio' && id ? document.getElementById(id)?.scrollIntoView() : window.scrollTo(0, 0)), 30)
        }
        return ahora
      })
    }
    window.addEventListener('hashchange', cambio)
    return () => window.removeEventListener('hashchange', cambio)
  }, [pagina])

  // Desde /terminos/ y /guias/ el inicio está una o dos carpetas más arriba
  const raiz = raizDe(pagina)
  const inicio = raiz || '#top'

  if (vista !== 'inicio') {
    return (
      <>
        <Cabecera volver inicio={inicio} />
        {/* El alta y el tablero muestran datos de la empresa y de sus clientes: Clarity no los graba. */}
        <main data-clarity-mask={vista === 'alta' || vista === 'panel' ? 'true' : undefined}>
          {vista === 'alta' ? <Alta /> : vista === 'terminos' ? <Terminos /> : vista === 'guias' ? <GuiasIndice raiz={raiz} />
            : vista.startsWith('guia:') ? <Guia slug={vista.slice(5)} raiz={raiz} /> : <Panel />}
        </main>
        <Pie raiz={raiz} />
      </>
    )
  }

  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Antes />
        <Control />
        <Comparacion />
        <Simulador />
        <Tablero />
        <Preguntas />
        <Guias />
        <Agenda />
      </main>
      <Pie />
      <nav className="barra-movil" aria-label="Accesos rápidos">
        <a {...linkAgenda}>Agendá una reunión de 15 min</a>
      </nav>
    </>
  )
}

function Pie({ raiz = '' }) {
  return (
    <footer className="pie">
      <div className="ancho">
        <b className="logo">cobranza<span>pyme</span></b>
        <p>Los ejemplos del sitio usan empresas, montos y contactos ficticios. Medimos el uso del sitio con Microsoft Clarity, sin grabar los datos de tus facturas ni de tu cuenta (más detalle en los términos). <a href={raiz + '#panel'}>Ingreso de clientes</a> · <a href={raiz + 'guias/'}>Guías de cobranza</a> · <a href={raiz ? raiz + 'terminos/' : '#terminos'}>Términos y condiciones</a>.</p>
      </div>
    </footer>
  )
}

function Cabecera({ volver, inicio = '#top' }) {
  return (
    <header className="cab">
      <div className="ancho cab-in">
        <a className="logo" href={inicio}>cobranza<span>pyme</span></a>
        {volver ? (
          <nav className="menu"><a className="cta-mini" href={inicio}>Volver al inicio</a></nav>
        ) : (
        <nav className="menu">
          <a href="#comparacion">Cuánto pagás</a>
          <a href="#simulador">Simulador</a>
          <a href="#preguntas">Preguntas</a>
          <a className="ingresar" href="#panel">Ingresar</a>
          <a className="cta-mini" {...linkAgenda}>Agendá 15 min</a>
        </nav>
        )}
      </div>
    </header>
  )
}

/* ---------------- Hero ---------------- */

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="ancho hero-in">
        <div>
          <p className="kicker antes">Muchas facturas no se cobran porque nadie las reclama</p>
          <h1>Reclamamos tus facturas vencidas. <em>Pagás {PCT} solo si cobrás.</em></h1>
          <p className="lead">
            Subís tu Excel y hacemos el seguimiento en tu nombre: emails, WhatsApp y llamadas. Tu cliente te paga directo a vos: la plata nunca pasa por nosotros.
          </p>
          <div className="acciones">
            <a className="boton lima" {...linkAgenda}>Agendá 15 minutos</a>
            <a className="boton linea-b" href="#simulador">Simulá con tu Excel</a>
          </div>
          <p className="garantias">Sin abono · Sin permanencia · Sin costo de alta</p>
        </div>
        <FacturaHero />
      </div>
      <div className="ancho cifras">
        <div><b>{PCT}</b><span>solo sobre lo que se cobra</span></div>
        <div><b>$0</b><span>de abono mensual</span></div>
        <div><b>Directo</b><span>a tu cuenta: la plata nunca pasa por nosotros</span></div>
      </div>
    </section>
  )
}

function FacturaHero() {
  const pasos = [1, 2, 3, 4, 7, 12]
  return (
    <div className="fac" aria-label="Ejemplo de una factura cobrada">
      <span className="etiqueta">Ejemplo</span>
      <div className="fac-top">
        <span>FACTURA A-0001-00001251</span>
        <span>Metalúrgica Funes SA</span>
      </div>
      <div className="fac-monto">{pesos(1420000)}</div>
      <div className="sellos">
        <span className="sello rojo">Vencida hace 14 días</span>
        <span className="sello lima-s">Pagada el día 12</span>
      </div>
      <ol className="fac-linea">
        {pasos.map((d) => (
          <li key={d} className={d === 12 ? 'fin' : ''}>
            <span className="punto" />
            <span>{d === 12 ? 'Día 12 · pagó' : 'Día ' + d}</span>
          </li>
        ))}
      </ol>
      <div className="fac-pie">
        <span>4 emails y 1 WhatsApp: pagó el día 12, sin llegar a la llamada.</span>
      </div>
    </div>
  )
}

/* ---------------- Control y tono ---------------- */

function Antes() {
  const etapas = [
    { quien: 'Factura vencida', que: 'Tu cliente no te pagó en la fecha.', tipo: 'inicio' },
    { quien: 'Nosotros', que: 'Durante 60 días: recordatorios cordiales por email, WhatsApp y llamada, en nombre de tu empresa. La relación con tu cliente queda intacta.', tipo: 'aca' },
    { quien: 'Cobranza de deudores en mora', que: 'Agencias que reclaman deudas atrasadas. Tono más duro y más tensión con tu cliente.' },
    { quien: 'Vía legal', que: 'Carta documento, abogados y juicio. Más tiempo y más costo.' },
  ]
  return (
    <section className="sec" id="antes">
      <div className="ancho">
        <h2 className="titulo">Llegamos antes de que la deuda se complique</h2>
        <p className="sub">
          No somos una agencia de cobranza de deudores en mora ni un estudio jurídico. Automatizamos tu reclamo de manera cordial vía E-Mail y WhatsApp desde los primeros días después del vencimiento, para que tus facturas no lleguen a esas instancias.
        </p>
        <ol className="ruta" aria-label="El camino de una factura vencida">
          {etapas.map((e, i) => (
            <li key={e.quien} className={e.tipo || ''}>
              <span className="ruta-n" aria-hidden="true">{i + 1}</span>
              <div className="ruta-t">
                {e.tipo === 'aca' && <span className="etiqueta-aca">Acá estamos</span>}
                <b>{e.quien}</b>
                <p>{e.que}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="ciclo" aria-label="El ciclo de 60 días">
          <div>
            <b>Días 1 a 30</b>
            <p>Emails los primeros días, WhatsApp los días 7 y 14 y una llamada el día 20.</p>
          </div>
          <div>
            <b>Días 31 a 60</b>
            <p>Un recordatorio por semana, más firme pero igual de cordial, y una segunda llamada cerca del día 45.</p>
          </div>
        </div>
        <p className="chico">Si una factura no se cobra en esos 60 días, vuelve a tu empresa con todo el historial de mensajes y decidís vos el próximo paso.</p>
      </div>
    </section>
  )
}

function Tablero() {
  const filas = [
    ['Frigorífico Las Tunas SA', 845000, 'Pago informado', 'e-info'],
    ['Molienda San Carlos SA', 2480000, 'Promesa de pago', 'e-prom'],
    ['Transportes Ruta Once SRL', 1320000, 'Pagada', 'e-paga'],
    ['Talleres Villa Amelia SA', 958000, 'Reclamada', 'e-recl'],
  ]
  return (
    <section className="sec" id="tablero">
      <div className="ancho tablero-sec">
        <div>
          <h2 className="titulo">Hacele el seguimiento desde un tablero</h2>
          <p className="sub">Ves cada factura con su estado y qué le dijimos a cada cliente. Cuando un cliente avisa que pagó, lo confirmás vos con un toque, porque la plata entra a tu cuenta.</p>
          <ul className="tablero-lista">
            <li>Subís tu lista de facturas abiertas una vez por semana (te lo recomendamos los lunes) o todas las veces que necesites: las nuevas entran solas y las que ya no están las damos por pagadas.</li>
            <li>Estado de cada factura, al día.</li>
            <li>Historial de emails, WhatsApp y llamadas.</li>
            <li>Pagos para confirmar y comprobantes.</li>
          </ul>
          <a className="boton negro-b" {...linkAgenda}>Agendá 15 min y te lo mostramos</a>
        </div>
        <div className="mini-tablero" aria-label="Vista previa del tablero, con datos de ejemplo">
          <span className="etiqueta">Ejemplo</span>
          <dl className="mini-kpis">
            <div><dt>Por cobrar</dt><dd className="mono">{pesos(4283000)}</dd></div>
            <div><dt>Cobrado</dt><dd className="mono">{pesos(1320000)}</dd></div>
            <div><dt>Para confirmar</dt><dd className="mono">1</dd></div>
          </dl>
          <ul className="mini-lista">
            {filas.map(([c, m, e, k]) => (
              <li key={c}>
                <span className="ml-c">{c}</span>
                <b className="mono">{pesos(m)}</b>
                <span className={'estado ' + k}>{e}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Control() {
  const items = [
    ['Te enterás de todo', 'Te copiamos en el primer y en el último email, y te mandamos un resumen todos los días.'],
    ['Tono amable', 'Mensajes cordiales en nombre de tu empresa. Cuidamos la relación con tu cliente.'],
    ['Tu empresa recibe los pagos', 'Tu cliente le paga directo a tu empresa, no a nosotros. Nosotros solo gestionamos el reclamo.'],
  ]
  return (
    <section className="sec" id="control">
      <div className="ancho">
        <h2 className="titulo">Vos seguís teniendo el control</h2>
        <div className="grilla3">
          {items.map(([t, d]) => (
            <article key={t} className="ben">
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- ¿Cuánto pagarías? (calculadora de recupero) ---------------- */

// Deja el número entre 0 y el máximo (si hay), también si lo escriben a mano o lo pegan.
function acotar(x, max) {
  const n = Number(x)
  if (!Number.isFinite(n)) return 0
  return Math.min(Math.max(n, 0), max ?? Infinity)
}

function Campo({ id, label, valor, set, sufijo, ayuda, paso = 1, max }) {
  return (
    <label className="campo" htmlFor={id}>
      <span>{label}</span>
      <span className="campo-in">
        <input id={id} type="number" inputMode="decimal" min="0" max={max} step={paso} value={valor}
          onChange={(e) => set(e.target.value === '' ? '' : acotar(e.target.value, max))}
          onBlur={(e) => set(acotar(e.target.value, max))} />
        {sufijo && <em>{sufijo}</em>}
      </span>
      {ayuda && <small>{ayuda}</small>}
    </label>
  )
}

function Comparacion() {
  const [vencido, setVencido] = useState(5000000)
  const [recupero, setRecupero] = useState(60)

  const v = Math.max(Number(vencido) || 0, 0)
  const r = Math.min(Math.max(Number(recupero) || 0, 0), 100)
  const recuperado = v * (r / 100)
  const pago = recuperado * COMISION
  const queda = recuperado - pago

  return (
    <section className="sec" id="comparacion">
      <div className="ancho">
        <h2 className="titulo">¿Cuánto pagarías?</h2>
        <p className="sub">Pagás {PCT} solo de lo que tu cliente te pague en los 60 días desde el primer mensaje. Si no recuperamos nada, no pagás nada.</p>
        <div className="comp">
          <div className="calc-in claro">
            <Campo id="f-v" label="Tengo vencido" valor={vencido} set={setVencido} sufijo="$" paso={100000} />
            <Campo id="f-r" label="Logramos recuperar" valor={recupero} set={setRecupero} sufijo="%" paso={5} max={100}
              ayuda="Es un ejemplo para simular: cambialo como quieras. No es una tasa garantizada." />
          </div>
          <div className="comp-out">
            <div className="barra-c">
              <span>Recuperado ({r.toLocaleString('es-AR')}%)</span>
              <div className="pista"><div className="lleno lima-b" style={{ width: r + '%' }} /></div>
              <b>{pesos(recuperado)}</b>
            </div>
            <div className="pago-calc">
              <span>Tu pago sería solo</span>
              <b className="mono">{pesos(pago)}</b>
              <small>{PCT} de lo recuperado. Hoy sin IVA adicional.</small>
            </div>
            <p className="veredicto">Te quedan <b>{pesos(queda)}</b>. Tu cliente te paga directo a vos y después te facturamos el {PCT}.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Simulador con tu Excel ---------------- */

function Simulador() {
  const [empresa, setEmpresa] = useState('Tu Empresa SRL')
  const [elegida, setElegida] = useState(0)
  const [vuelta, setVuelta] = useState(0)
  return (
    <section className="sec demo" id="simulador">
      <div className="ancho">
        <h2 className="titulo">Simulá con tu Excel</h2>
        <p className="sub">Se lee solo en tu navegador: no se guarda ni se envía a ningún lado.</p>
        {/* Lo que sale del Excel no se graba en Clarity */}
        <div data-clarity-mask="true">
        <CargaFacturas despues={({ validas, vuelta: carga, paso }) => (
          <div className="paso-demo">
            <h3><span className="paso-n">{paso}</span> Así gestionamos el cobro de una factura</h3>
            <div className="sim-form">
              <label className="campo">
                <span>Factura</span>
                <select value={Math.min(elegida, validas.length - 1)} onChange={(e) => { setElegida(+e.target.value); setVuelta((v) => v + 1) }}>
                  {validas.map((f, i) => <option key={i} value={i}>{f.cliente} · {f.factura} · {pesos(f.monto)}</option>)}
                </select>
              </label>
              <label className="campo">
                <span>Tu empresa</span>
                <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
              </label>
              <button className="boton lima" onClick={() => setVuelta((v) => v + 1)}>Ver de nuevo</button>
            </div>
            <Simulacion key={carga + '-' + vuelta} f={validas[Math.min(elegida, validas.length - 1)]} empresa={empresa} />
          </div>
        )} />
        </div>
      </div>
    </section>
  )
}

const CANAL = { email: 'Email', whatsapp: 'WhatsApp', llamada: 'Llamada', respuesta: 'Respuesta', pago: 'Pago' }

function Simulacion({ f, empresa }) {
  const [vistos, setVistos] = useState(1)
  const [auto, setAuto] = useState(true)
  const fin = useRef(null)
  const caja_ref = useRef(null)
  const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!auto || vistos >= HISTORIA.length) return
    const t = setTimeout(() => setVistos((v) => v + 1), reducido ? 200 : 1400)
    return () => clearTimeout(t)
  }, [vistos, auto])

  // Solo acompaña con el scroll si la persona ya está mirando la simulación
  useEffect(() => {
    const caja = caja_ref.current
    if (vistos === 1 || !caja || !fin.current) return
    const r = caja.getBoundingClientRect()
    if (r.top < window.innerHeight && r.bottom > 0) fin.current.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' })
  }, [vistos])

  const vars = {
    cliente: f.cliente,
    empresa: empresa || 'tu empresa',
    factura: f.factura || 'sin número',
    monto: pesos(f.monto),
    telefono: f.telefono || 'su celular',
    venc: f.vencimiento ? ` desde el ${f.vencimiento}` : '',
  }
  const dia = HISTORIA[vistos - 1].dia
  const terminado = vistos >= HISTORIA.length

  return (
    <div className="sim" ref={caja_ref}>
      <div className="sim-barra">
        <div className="sim-dias">
          <span>Día {dia} de 20</span>
          <div className="pista"><div className="lleno lima-b" style={{ width: (dia / 20) * 100 + '%' }} /></div>
        </div>
        <div className="acciones chica">
          {!terminado && <button className="boton linea-n" onClick={() => { setAuto(false); setVistos((v) => v + 1) }}>Siguiente día</button>}
          {!terminado && <button className="boton linea-n" onClick={() => { setAuto(false); setVistos(HISTORIA.length) }}>Ver todo</button>}
        </div>
      </div>
      <ol className="hist">
        {HISTORIA.slice(0, vistos).map((p, i) => (
          <li key={i} className={'ev ' + p.tipo} ref={i === vistos - 1 ? fin : null}>
            <div className="ev-dia">Día {p.dia}</div>
            <div className="ev-cuerpo">
              <div className="ev-cab">
                <span className={'canal ' + p.tipo}>{CANAL[p.tipo]}</span>
                <span className="ev-estado">{rellenar(p.estado, vars)}</span>
              </div>
              {p.tipo === 'email' && (
                <div className="mail-cab">
                  <span><em>De</em> Cobranza Pyme, en nombre de {vars.empresa}</span>
                  <span><em>Para</em> {f.email || 'email del cliente'}</span>
                  <span><em>Asunto</em> <b>{rellenar(p.asunto, vars)}</b></span>
                </div>
              )}
              {p.tipo === 'pago' ? (
                <div className="pago-box">
                  <p>{rellenar(p.texto, vars)}</p>
                  <div className="resumen">
                    <div><b>{pesos(f.monto)}</b><span>cobraste</span></div>
                    <div><b>{pesos(f.monto * COMISION)}</b><span>nuestra comisión ({PCT})</span></div>
                    <div><b>{pesos(f.monto * (1 - COMISION))}</b><span>te queda</span></div>
                  </div>
                </div>
              ) : (
                <p className="ev-texto">{rellenar(p.texto, vars)}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {terminado && (
        <div className="fin-sim">
          <p className="chico">Simulación: no se envió ningún email, WhatsApp ni llamada.</p>
          <p><b>¿Lo vemos con tus facturas reales?</b></p>
          <a className="boton negro-b" {...linkAgenda}>Agendá 15 minutos</a>
        </div>
      )}
    </div>
  )
}

/* ---------------- Preguntas frecuentes ---------------- */

function Preguntas() {
  return (
    <section className="sec" id="preguntas">
      <div className="ancho angosto">
        <h2 className="titulo">Preguntas frecuentes</h2>
        <div className="faq">
          {FAQ.map(([p, r]) => (
            <details key={p}>
              <summary>{p}</summary>
              <p>{r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Guías ---------------- */

function Guias() {
  return (
    <section className="sec" id="guias">
      <div className="ancho angosto">
        <h2 className="titulo">Guías para cobrar a tiempo</h2>
        <p className="sub">Si preferís reclamar vos, acá tenés cómo hacerlo, con modelos de mensaje listos para copiar.</p>
        <ListaGuias />
      </div>
    </section>
  )
}

/* ---------------- Agendar una reunión ---------------- */

function Agenda() {
  return (
    <section className="sec lima-sec" id="agenda">
      <div className="ancho agenda">
        <div>
          <h2 className="titulo">Coordinemos una reunión de 15 minutos</h2>
          <p className="sub">Por videollamada, con tus facturas reales.</p>
          <ol className="puntos">
            <li>Leemos tu Excel en el momento.</li>
            <li>Te mostramos los mensajes que recibiría cada cliente.</li>
            <li>Calculamos cuánto pagarías con tus números.</li>
          </ol>
          <p className="chico">Estamos sumando las primeras pymes al piloto.</p>
        </div>
        <div className="agenda-box">
          <b>15 min</b>
          <span>por videollamada</span>
          {AGENDA_URL ? (
            <a className="boton negro-b" href={AGENDA_URL} target="_blank" rel="noopener noreferrer">Elegir horario</a>
          ) : (
            <p className="chico agenda-pronto">Estamos abriendo la agenda: muy pronto vas a poder elegir el horario acá.</p>
          )}
        </div>
      </div>
    </section>
  )
}
