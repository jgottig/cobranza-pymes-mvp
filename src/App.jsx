import React, { useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, CAMPOS, EJEMPLO, HISTORIA, pesos, rellenar } from './data.js'

const BASE = import.meta.env.BASE_URL

// TODO: poner acá el link de la página de reservas de Google Calendar (agenda de citas de 15 minutos).
// Mientras esté vacío, el botón muestra un aviso y no lleva a ningún lado.
const AGENDA_URL = ''

export default function App() {
  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Control />
        <Comparacion />
        <Demo />
        <Agenda />
      </main>
      <footer className="pie">
        <div className="ancho">
          <b className="logo">cobranza<span>pyme</span></b>
          <p>Sitio de demostración. Empresas, montos y contactos ficticios: no se envía ningún mensaje real.</p>
        </div>
      </footer>
      <a className="barra-movil" href="#agenda">Agendá una demo de 15 minutos</a>
    </>
  )
}

function Cabecera() {
  return (
    <header className="cab">
      <div className="ancho cab-in">
        <a className="logo" href="#top">cobranza<span>pyme</span></a>
        <nav className="menu">
          <a href="#comparacion">Comparación</a>
          <a href="#demo">Demo</a>
          <a className="cta-mini" href="#agenda">Agendá 15 min</a>
        </nav>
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
          <h1>Gestionamos el cobro de tus facturas vencidas. <em>Pagás 3% solo si cobrás.</em></h1>
          <p className="lead">
            Subís tu Excel y hacemos el seguimiento en tu nombre: emails, WhatsApp y una llamada. Tu cliente te paga directo a vos: la plata nunca pasa por nosotros.
          </p>
          <div className="acciones">
            <a className="boton lima" href="#demo">Probá la demo</a>
            <a className="boton linea-b" href="#agenda">Agendá 15 minutos</a>
          </div>
          <p className="garantias">Sin abono · Sin permanencia · Empezás con un Excel</p>
        </div>
        <FacturaHero />
      </div>
      <div className="ancho cifras">
        <div><b>3%</b><span>solo sobre lo que se cobra</span></div>
        <div><b>$0</b><span>de abono mensual</span></div>
        <div><b>Directo</b><span>a tu cuenta: la plata nunca pasa por nosotros</span></div>
      </div>
    </section>
  )
}

function FacturaHero() {
  const pasos = [1, 2, 3, 4, 7, 14, 20]
  return (
    <div className="fac" aria-label="Ejemplo de una factura cobrada">
      <span className="etiqueta">Ejemplo</span>
      <div className="fac-top">
        <span>FACTURA A-0001-00001251</span>
        <span>Metalúrgica Funes SA</span>
      </div>
      <div className="fac-monto">{pesos(1320000)}</div>
      <div className="sellos">
        <span className="sello rojo">Vencida hace 44 días</span>
        <span className="sello lima-s">Cobrada el día 20</span>
      </div>
      <ol className="fac-linea">
        {pasos.map((d) => (
          <li key={d} className={d === 20 ? 'fin' : ''}>
            <span className="punto" />
            <span>Día {d}</span>
          </li>
        ))}
      </ol>
      <div className="fac-pie">
        <span>Email · Email · Email · Email · WhatsApp · WhatsApp · Llamada</span>
      </div>
    </div>
  )
}

/* ---------------- Control y tono ---------------- */

function Control() {
  const items = [
    ['Te enterás de todo', 'Te copiamos en el primer y en el último email, y te mandamos un resumen todos los días.'],
    ['Tono amable', 'Mensajes cordiales en nombre de tu empresa. Cuidamos la relación con tu cliente.'],
    ['Una persona para los reclamos', 'Si tu cliente discute la factura, lo atiende una persona, no un mensaje automático.'],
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

/* ---------------- Comparación con vender la factura ---------------- */

function Campo({ id, label, valor, set, sufijo, ayuda, paso = 1 }) {
  return (
    <label className="campo" htmlFor={id}>
      <span>{label}</span>
      <span className="campo-in">
        <input id={id} type="number" inputMode="decimal" min="0" step={paso} value={valor}
          onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} />
        {sufijo && <em>{sufijo}</em>}
      </span>
      {ayuda && <small>{ayuda}</small>}
    </label>
  )
}

function Comparacion() {
  const [monto, setMonto] = useState(1000000)
  const [dias, setDias] = useState(90)
  const [tna, setTna] = useState(35)

  const m = Number(monto) || 0
  const costoBanco = m * ((Number(tna) || 0) / 100) * ((Number(dias) || 0) / 365)
  const costoNos = m * COMISION
  const dif = costoBanco - costoNos
  const max = Math.max(costoBanco, costoNos, 1)

  return (
    <section className="sec" id="comparacion">
      <div className="ancho">
        <h2 className="titulo">Vender tu factura o gestionar su cobro</h2>
        <p className="sub">Descontarla en un banco o financiera cuesta intereses aunque tu cliente pague. Con nosotros pagás 3% de lo que tu cliente pague en los 60 días desde el primer mensaje.</p>
        <div className="comp">
          <div className="calc-in claro">
            <Campo id="f-m" label="Monto de la factura" valor={monto} set={setMonto} sufijo="$" paso={50000} />
            <Campo id="f-d" label="Días hasta que te paguen" valor={dias} set={setDias} sufijo="días" />
            <Campo id="f-t" label="Tasa anual del banco (TNA)" valor={tna} set={setTna} sufijo="%"
              ayuda="Estimación de ejemplo. Poné la tasa que te ofrecen." />
          </div>
          <div className="comp-out">
            <div className="barra-c">
              <span>Vender la factura</span>
              <div className="pista"><div className="lleno rojo-b" style={{ width: (costoBanco / max) * 100 + '%' }} /></div>
              <b>{pesos(costoBanco)}</b>
            </div>
            <div className="barra-c">
              <span>Gestionar el cobro con nosotros (3%)</span>
              <div className="pista"><div className="lleno lima-b" style={{ width: (costoNos / max) * 100 + '%' }} /></div>
              <b>{pesos(costoNos)}</b>
            </div>
            <p className="veredicto">
              {dif > 0
                ? <>Te ahorrás <b>{pesos(dif)}</b> en esta factura. Y si no se cobra, no pagás nada.</>
                : <>Con estos números, vender la factura sale <b>{pesos(-dif)}</b> menos. Conviene solo si necesitás la plata hoy.</>}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Demo ---------------- */

const normal = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[_.]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()

export function detectar(cabeceras) {
  const mapa = {}
  const usadas = new Set()
  for (const c of CAMPOS) {
    const exacta = cabeceras.find((h) => !usadas.has(h) && c.alias.includes(normal(h)))
    const parcial = exacta || cabeceras.find((h) => !usadas.has(h) && c.alias.some((a) => a.length > 3 && normal(h).includes(a)))
    mapa[c.id] = parcial || ''
    if (parcial) usadas.add(parcial)
  }
  return mapa
}

export function aMonto(v) {
  if (typeof v === 'number') return v
  let s = String(v ?? '').replace(/[$\sARS]/g, '')
  if (!s) return null
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.')
  else s = s.replace(/[.,](?=\d{3}(\D|$))/g, '')
  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

function aTexto(v) {
  return String(v ?? '').trim()
}

// Excel guarda las fechas como número de días desde 1899-12-30
function aFechaTexto(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000)
    return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()].map((n) => String(n).padStart(2, '0')).join('/')
  }
  return aTexto(v)
}

async function leerArchivo(file) {
  const XLSX = await import('xlsx')
  const buf = await file.arrayBuffer()
  // Los CSV se leen como texto UTF-8 y sin convertir fechas (así 02/11 es 2 de noviembre)
  const wb = /\.csv$/i.test(file.name)
    ? XLSX.read(new TextDecoder('utf-8').decode(buf), { type: 'string', raw: true })
    : XLSX.read(buf, { type: 'array' })
  const hoja = wb.Sheets[wb.SheetNames[0]]
  return XLSX.utils.sheet_to_json(hoja, { defval: '', raw: true })
}

function Demo() {
  const [filas, setFilas] = useState(null)
  const [cabeceras, setCabeceras] = useState([])
  const [mapa, setMapa] = useState({})
  const [archivo, setArchivo] = useState('')
  const [error, setError] = useState('')
  const [arrastre, setArrastre] = useState(false)
  const [empresa, setEmpresa] = useState('Tu Empresa SRL')
  const [elegida, setElegida] = useState(0)
  const [vuelta, setVuelta] = useState(0)

  const cargar = (rows, nombre) => {
    if (!rows.length) { setError('El archivo no tiene filas.'); return }
    const cab = Object.keys(rows[0])
    setFilas(rows); setCabeceras(cab); setMapa(detectar(cab)); setArchivo(nombre); setError(''); setElegida(0); setVuelta((v) => v + 1)
    setTimeout(() => document.getElementById('entendimos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const subir = async (file) => {
    if (!file) return
    try {
      cargar(await leerArchivo(file), file.name)
    } catch {
      setError('No pudimos leer el archivo. Probá con un .xlsx o un .csv.')
    }
  }

  const facturas = useMemo(() => {
    if (!filas) return []
    return filas.map((r) => {
      const v = (id) => (mapa[id] ? r[mapa[id]] : '')
      return {
        cliente: aTexto(v('cliente')),
        email: aTexto(v('email')),
        telefono: aTexto(v('telefono')),
        monto: aMonto(v('monto')),
        factura: aTexto(v('factura')),
        vencimiento: aFechaTexto(v('vencimiento')),
      }
    }).filter((f) => f.cliente || f.factura)
  }, [filas, mapa])

  const faltan = CAMPOS.filter((c) => c.obligatorio && !mapa[c.id])
  const validas = facturas.filter((f) => f.cliente && f.monto != null)
  const total = validas.reduce((s, f) => s + f.monto, 0)
  const clientes = new Set(validas.map((f) => f.cliente)).size
  const lista = filas && faltan.length === 0 && validas.length > 0

  return (
    <section className="sec demo" id="demo">
      <div className="ancho">
        <h2 className="titulo">Probá con tu Excel</h2>
        <p className="sub">Se lee solo en tu navegador: no se guarda ni se envía a ningún lado.</p>

        <div className="demo-dos">
          <div className="paso-demo">
            <h3><span className="paso-n">1</span> Columnas que necesitás</h3>
            <ul className="chips">
              {CAMPOS.map((c) => (
                <li key={c.id} className={c.obligatorio ? '' : 'opc'}>
                  <b>{c.nombre}{c.obligatorio ? '' : ' (opcional)'}</b>
                  <span>{c.ej}</span>
                </li>
              ))}
            </ul>
            <p className="chico">Una fila por factura. Aceptamos nombres parecidos, como “Razón social” o “Importe”.</p>
            <div className="acciones">
              <a className="boton linea-n" href={BASE + 'ejemplo-facturas.xlsx'} download>Ejemplo en Excel</a>
              <a className="boton linea-n" href={BASE + 'ejemplo-facturas.csv'} download>Ejemplo en CSV</a>
            </div>
          </div>

          <div className="paso-demo">
            <h3><span className="paso-n">2</span> Subí tu archivo</h3>
            <label
              className={'zona' + (arrastre ? ' activa' : '')}
              onDragOver={(e) => { e.preventDefault(); setArrastre(true) }}
              onDragLeave={() => setArrastre(false)}
              onDrop={(e) => { e.preventDefault(); setArrastre(false); subir(e.dataTransfer.files[0]) }}
            >
              <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => subir(e.target.files[0])} />
              <b>Arrastrá tu archivo o tocá acá</b>
              <span>.xlsx, .xls o .csv</span>
            </label>
            <div className="acciones">
              <button className="boton negro-b" onClick={() => cargar(EJEMPLO, 'Datos de ejemplo')}>Usar datos de ejemplo</button>
            </div>
            {error && <p className="error">{error}</p>}
          </div>
        </div>

        {filas && (
          <div className="paso-demo" id="entendimos">
            <h3><span className="paso-n">3</span> Esto entendimos</h3>
            <p className="chico">{archivo} · {filas.length} filas. Si una columna quedó mal, elegila vos.</p>
            <div className="mapeo">
              {CAMPOS.map((c) => (
                <label key={c.id} className={'map ' + (mapa[c.id] ? 'ok' : c.obligatorio ? 'falta' : 'opc')}>
                  <span className="map-cab">
                    <b>{c.nombre}</b>
                    <em>{mapa[c.id] ? 'Encontrada' : c.obligatorio ? 'Falta' : 'Opcional'}</em>
                  </span>
                  <select value={mapa[c.id] || ''} onChange={(e) => setMapa((m) => ({ ...m, [c.id]: e.target.value }))}>
                    <option value="">Sin columna</option>
                    {cabeceras.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </label>
              ))}
            </div>
            {faltan.length > 0 ? (
              <p className="error">Falta {faltan.map((c) => c.nombre.toLowerCase()).join(', ')}. Elegí la columna o agregala a tu archivo.</p>
            ) : (
              <div className="resumen">
                <div><b>{validas.length}</b><span>facturas</span></div>
                <div><b>{clientes}</b><span>clientes</span></div>
                <div><b>{pesos(total)}</b><span>a cobrar</span></div>
              </div>
            )}
          </div>
        )}

        {lista && (
          <div className="paso-demo">
            <h3><span className="paso-n">4</span> Así gestionamos el cobro de una factura</h3>
            <div className="sim-form">
              <label className="campo">
                <span>Factura</span>
                <select value={elegida} onChange={(e) => { setElegida(+e.target.value); setVuelta((v) => v + 1) }}>
                  {validas.map((f, i) => <option key={i} value={i}>{f.cliente} · {f.factura} · {pesos(f.monto)}</option>)}
                </select>
              </label>
              <label className="campo">
                <span>Tu empresa</span>
                <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
              </label>
              <button className="boton lima" onClick={() => setVuelta((v) => v + 1)}>Ver de nuevo</button>
            </div>
            <Simulacion key={vuelta} f={validas[elegida] || validas[0]} empresa={empresa} />
          </div>
        )}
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
                  <span><em>De</em> Administración de {vars.empresa}</span>
                  <span><em>Para</em> {f.email || 'email del cliente'}</span>
                  <span><em>Asunto</em> <b>{rellenar(p.asunto, vars)}</b></span>
                </div>
              )}
              {p.tipo === 'pago' ? (
                <div className="pago-box">
                  <p>{rellenar(p.texto, vars)}</p>
                  <div className="resumen">
                    <div><b>{pesos(f.monto)}</b><span>cobraste</span></div>
                    <div><b>{pesos(f.monto * COMISION)}</b><span>nuestra comisión (3%)</span></div>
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
          <a className="boton negro-b" href="#agenda">Agendá 15 minutos</a>
        </div>
      )}
    </div>
  )
}

/* ---------------- Agendar una reunión ---------------- */

function Agenda() {
  const [aviso, setAviso] = useState(false)
  return (
    <section className="sec lima-sec" id="agenda">
      <div className="ancho agenda">
        <div>
          <h2 className="titulo">Agendá una demo de 15 minutos</h2>
          <p className="sub">Elegís un horario libre y lo vemos por videollamada.</p>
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
            <button className="boton negro-b" onClick={() => setAviso(true)}>Elegir horario</button>
          )}
          {aviso && <p className="chico" role="status">Muy pronto vas a poder elegir el horario acá.</p>}
        </div>
      </div>
    </section>
  )
}
