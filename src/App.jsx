import React, { useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, VENTANA_DIAS, CAMPOS, EJEMPLO, HISTORIA, pesos, numero, rellenar } from './data.js'

const BASE = import.meta.env.BASE_URL

export default function App() {
  return (
    <>
      <Cabecera />
      <main>
        <Hero />
        <Beneficios />
        <Calculadora />
        <Factoring />
        <ComoFunciona />
        <Demo />
        <Precio />
        <Preguntas />
      </main>
      <footer className="pie">
        <div className="ancho">
          <b className="logo">cobranza<span>pyme</span></b>
          <p>Sitio de demostración. Nombre provisorio. Todas las empresas, montos y contactos de la demo son ficticios y no se envía ningún mensaje real.</p>
        </div>
      </footer>
    </>
  )
}

function Cabecera() {
  return (
    <header className="cab">
      <div className="ancho cab-in">
        <a className="logo" href="#top">cobranza<span>pyme</span></a>
        <nav className="menu">
          <a href="#ahorro">Ahorro</a>
          <a href="#factoring">Vs. descontar facturas</a>
          <a href="#como">Cómo funciona</a>
          <a href="#precio">Precio</a>
          <a className="cta-mini" href="#demo">Probá la demo</a>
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
          <p className="kicker">Cobranza automática para pymes que le venden a otras empresas</p>
          <h1>Cobrá lo que te deben. <em>Sin perseguir a nadie</em> y sin regalarle tu plata al banco.</h1>
          <p className="lead">
            Subís tu lista de facturas vencidas y nosotros hacemos el seguimiento en tu nombre: emails, WhatsApp y una
            llamada cuando hace falta. Tu cliente te paga a vos. Nosotros cobramos solo si cobrás.
          </p>
          <div className="acciones">
            <a className="boton lima" href="#demo">Probá la demo con tu Excel</a>
            <a className="boton linea-b" href="#ahorro">Calculá cuánto ahorrás</a>
          </div>
        </div>
        <FacturaHero />
      </div>
      <div className="ancho cifras">
        <div><b>5%</b><span>solo sobre lo que recuperamos</span></div>
        <div><b>$0</b><span>de abono mensual o alta</span></div>
        <div><b>3 canales</b><span>email, WhatsApp y llamada, en tu nombre</span></div>
      </div>
    </section>
  )
}

function FacturaHero() {
  const pasos = [1, 2, 3, 4, 7, 14, 20]
  return (
    <div className="fac" aria-label="Ejemplo de una factura cobrada">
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

/* ---------------- Beneficios ---------------- */

function Beneficios() {
  const items = [
    ['Cobrás antes', 'Un seguimiento constante, todos los días que hace falta, sin que nadie de tu equipo se olvide.'],
    ['Liberás horas', 'Tu equipo deja de mandar mails y hacer llamadas incómodas. Se dedica a vender y a producir.'],
    ['Cuidás la relación', 'Mensajes cordiales, en nombre de tu empresa, que suben el tono de a poco. Pausás a cualquier cliente cuando quieras.'],
    ['No vendés tus facturas', 'No pagás intereses ni descuentos por adelantar la plata. Tu factura sigue siendo tuya.'],
  ]
  return (
    <section className="sec">
      <div className="ancho">
        <h2 className="titulo">Lo que ganás</h2>
        <div className="grilla4">
          {items.map(([t, d], i) => (
            <article key={t} className="ben">
              <span className="num">0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Calculadora de ahorro ---------------- */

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

function Calculadora() {
  const [vencido, setVencido] = useState(5000000)
  const [recupero, setRecupero] = useState(60)
  const [horas, setHoras] = useState(6)
  const [costoHora, setCostoHora] = useState(9000)

  const recuperado = (Number(vencido) || 0) * ((Number(recupero) || 0) / 100)
  const comision = recuperado * COMISION
  const horasMes = (Number(horas) || 0) * 4.33
  const ahorroHoras = horasMes * (Number(costoHora) || 0)

  return (
    <section className="sec azul" id="ahorro">
      <div className="ancho">
        <h2 className="titulo">¿Cuánto ganás por mes?</h2>
        <p className="sub">Cambiá los números por los de tu empresa. Los valores que vienen cargados son estimaciones de ejemplo.</p>
        <div className="calc">
          <div className="calc-in">
            <Campo id="c-venc" label="Facturas vencidas por mes" valor={vencido} set={setVencido} sufijo="$" paso={100000} />
            <Campo id="c-rec" label="Parte que esperamos recuperar" valor={recupero} set={setRecupero} sufijo="%"
              ayuda="Estimación: lo medimos de verdad en el piloto." />
            <Campo id="c-hs" label="Horas por semana que tu equipo persigue pagos" valor={horas} set={setHoras} sufijo="h" />
            <Campo id="c-costo" label="Costo de una hora de tu equipo" valor={costoHora} set={setCostoHora} sufijo="$" paso={500} />
          </div>
          <div className="calc-out">
            <div className="res grande-r"><span>Plata que vuelve a tu caja</span><b>{pesos(recuperado)}</b></div>
            <div className="res"><span>Nuestra comisión (5%)</span><b>{pesos(comision)}</b></div>
            <div className="res"><span>Te queda en tu cuenta</span><b className="lima-t">{pesos(recuperado - comision)}</b></div>
            <div className="res"><span>Horas que tu equipo recupera</span><b>{numero(horasMes)} h · {pesos(ahorroHoras)}</b></div>
            <p className="nota">Si no recuperamos nada, no pagás nada.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Comparación con descontar facturas ---------------- */

function Factoring() {
  const [monto, setMonto] = useState(1000000)
  const [dias, setDias] = useState(90)
  const [tna, setTna] = useState(35)
  const [gastos, setGastos] = useState(1)

  const m = Number(monto) || 0
  const interes = m * ((Number(tna) || 0) / 100) * ((Number(dias) || 0) / 365)
  const costoGastos = m * ((Number(gastos) || 0) / 100)
  const costoBanco = interes + costoGastos
  const costoNos = m * COMISION
  const dif = costoBanco - costoNos
  const max = Math.max(costoBanco, costoNos, 1)

  return (
    <section className="sec" id="factoring">
      <div className="ancho">
        <h2 className="titulo">Cobrar vs. vender tu factura</h2>
        <p className="sub">
          Muchas pymes descuentan sus facturas o cheques en un banco o una financiera para tener la plata antes. Eso
          cuesta intereses y gastos aunque tu cliente pague. Compará con nuestro 5%, que pagás solo si cobrás.
        </p>
        <div className="comp">
          <div className="calc-in claro">
            <Campo id="f-m" label="Monto de la factura" valor={monto} set={setMonto} sufijo="$" paso={50000} />
            <Campo id="f-d" label="Días que faltan para que te paguen" valor={dias} set={setDias} sufijo="días" />
            <Campo id="f-t" label="Tasa anual (TNA) del descuento" valor={tna} set={setTna} sufijo="%"
              ayuda="Estimación de ejemplo. Poné la tasa que te ofrece tu banco o financiera." />
            <Campo id="f-g" label="Comisiones y gastos" valor={gastos} set={setGastos} sufijo="%" paso={0.5}
              ayuda="Estimación de ejemplo." />
          </div>
          <div className="comp-out">
            <div className="barra-c">
              <span>Descontar la factura</span>
              <div className="pista"><div className="lleno rojo-b" style={{ width: (costoBanco / max) * 100 + '%' }} /></div>
              <b>{pesos(costoBanco)}</b>
            </div>
            <div className="barra-c">
              <span>Cobrar con nosotros (5%)</span>
              <div className="pista"><div className="lleno lima-b" style={{ width: (costoNos / max) * 100 + '%' }} /></div>
              <b>{pesos(costoNos)}</b>
            </div>
            <p className="veredicto">
              {dif > 0
                ? <>Con estos números te ahorrás <b>{pesos(dif)}</b> por esta factura.</>
                : <>Con estos números, descontar sale <b>{pesos(-dif)}</b> menos. Conviene si necesitás la plata hoy mismo; nosotros te ayudamos a cobrar sin vender la factura.</>}
            </p>
            <ul className="puntos">
              <li>Al descontar pagás siempre, aunque tu cliente pague a tiempo.</li>
              <li>Si el descuento es con recurso y tu cliente no paga, lo devolvés vos.</li>
              <li>Con nosotros la factura sigue siendo tuya, y si no la cobramos, no pagás nada.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Cómo funciona ---------------- */

function ComoFunciona() {
  const pasos = [
    ['Subís tu Excel', 'Cliente, email, teléfono, monto y número de factura. Más adelante, conexión directa con tu sistema.'],
    ['Revisamos y te mostramos', 'Detectamos las columnas y quién está atrasado, ordenado por monto y días.'],
    ['Seguimos a cada cliente', 'Emails los primeros días, después WhatsApp y una llamada. Siempre en nombre de tu empresa.'],
    ['Te pagan a vos', 'Cada mes comparamos tu lista de facturas. Te facturamos el 5% de lo cobrado en los 60 días.'],
  ]
  return (
    <section className="sec negro" id="como">
      <div className="ancho">
        <h2 className="titulo">Cómo funciona</h2>
        <ol className="flujo">
          {pasos.map(([t, d], i) => (
            <li key={t}>
              <span className="paso-n">{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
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
  const [simulando, setSimulando] = useState(false)

  const cargar = (rows, nombre) => {
    if (!rows.length) { setError('El archivo no tiene filas.'); return }
    const cab = Object.keys(rows[0])
    setFilas(rows); setCabeceras(cab); setMapa(detectar(cab)); setArchivo(nombre); setError(''); setElegida(0); setSimulando(false)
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

  return (
    <section className="sec demo" id="demo">
      <div className="ancho">
        <h2 className="titulo">Probá la demo</h2>
        <p className="sub">Subí tu Excel o CSV de facturas pendientes. Se lee solo en tu navegador: no se guarda ni se envía a ningún lado.</p>

        <div className="paso-demo">
          <h3><span className="paso-n">1</span> Tu archivo necesita estas columnas</h3>
          <div className="scroll">
            <table className="tabla">
              <thead><tr><th>Columna</th><th>Qué es</th><th>Ejemplo</th><th></th></tr></thead>
              <tbody>
                {CAMPOS.map((c) => (
                  <tr key={c.id}>
                    <td><b>{c.nombre}</b></td>
                    <td>{c.que}</td>
                    <td className="mono">{c.ej}</td>
                    <td>{c.obligatorio ? 'Obligatoria' : 'Opcional'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="chico">Aceptamos nombres parecidos, como “Razón social”, “Importe” o “Celular”. Una fila por factura.</p>
          <div className="acciones">
            <a className="boton linea-n" href={BASE + 'ejemplo-facturas.xlsx'} download>Descargar ejemplo en Excel</a>
            <a className="boton linea-n" href={BASE + 'ejemplo-facturas.csv'} download>Descargar ejemplo en CSV</a>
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
            <b>Arrastrá tu archivo acá o tocá para elegirlo</b>
            <span>.xlsx, .xls o .csv</span>
          </label>
          <div className="acciones">
            <button className="boton negro-b" onClick={() => cargar(EJEMPLO, 'Datos de ejemplo')}>Usar datos de ejemplo</button>
          </div>
          {error && <p className="error">{error}</p>}
        </div>

        {filas && (
          <div className="paso-demo" id="entendimos">
            <h3><span className="paso-n">3</span> Esto es lo que entendimos</h3>
            <p className="chico">Archivo: {archivo} · {filas.length} filas. Si alguna columna quedó mal, elegila vos.</p>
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
              <p className="error">Falta {faltan.map((c) => c.nombre.toLowerCase()).join(', ')}. Elegí la columna correcta o agregala a tu archivo.</p>
            ) : (
              <>
                <div className="resumen">
                  <div><b>{validas.length}</b><span>facturas</span></div>
                  <div><b>{clientes}</b><span>clientes</span></div>
                  <div><b>{pesos(total)}</b><span>a cobrar</span></div>
                </div>
                <div className="scroll">
                  <table className="tabla">
                    <thead><tr><th>Cliente</th><th>Email</th><th>Teléfono</th><th>Factura</th><th className="der">Monto</th></tr></thead>
                    <tbody>
                      {validas.slice(0, 8).map((f, i) => (
                        <tr key={i}>
                          <td>{f.cliente}</td><td>{f.email || <span className="error">sin email</span>}</td>
                          <td>{f.telefono || <span className="error">sin teléfono</span>}</td>
                          <td className="mono">{f.factura}</td><td className="der">{pesos(f.monto)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {validas.length > 8 && <p className="chico">Y {validas.length - 8} facturas más.</p>}
                {validas.length < facturas.length && <p className="chico">{facturas.length - validas.length} filas sin cliente o monto válido quedaron afuera.</p>}
              </>
            )}
          </div>
        )}

        {filas && faltan.length === 0 && validas.length > 0 && (
          <div className="paso-demo">
            <h3><span className="paso-n">4</span> Simulá la cobranza de una factura</h3>
            <div className="sim-form">
              <label className="campo">
                <span>Factura</span>
                <select value={elegida} onChange={(e) => { setElegida(+e.target.value); setSimulando(false) }}>
                  {validas.map((f, i) => <option key={i} value={i}>{f.cliente} · {f.factura} · {pesos(f.monto)}</option>)}
                </select>
              </label>
              <label className="campo">
                <span>Nombre de tu empresa</span>
                <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
              </label>
              <button className="boton lima" onClick={() => setSimulando((s) => s ? false : true)}>
                {simulando ? 'Reiniciar' : 'Simular la cobranza'}
              </button>
            </div>
            {simulando && <Simulacion key={elegida + empresa} f={validas[elegida] || validas[0]} empresa={empresa} />}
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
  const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (!auto || vistos >= HISTORIA.length) return
    const t = setTimeout(() => setVistos((v) => v + 1), reducido ? 200 : 1400)
    return () => clearTimeout(t)
  }, [vistos, auto])

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' })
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
    <div className="sim">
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
                    <div><b>{pesos(f.monto * COMISION)}</b><span>nuestra comisión (5%)</span></div>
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
      {terminado && <p className="chico">Simulación: no se envió ningún email, WhatsApp ni llamada.</p>}
    </div>
  )
}

/* ---------------- Precio y preguntas ---------------- */

function Precio() {
  return (
    <section className="sec lima-sec" id="precio">
      <div className="ancho precio">
        <div>
          <h2 className="titulo">Pagás solo si cobrás</h2>
          <ul className="puntos">
            <li>5% de cada factura que tu cliente pague dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje.</li>
            <li>Sin abono mensual, sin costo de alta, sin permanencia.</li>
            <li>Lo verificamos comparando tu lista de facturas cada mes.</li>
            <li>La plata entra directo a tu cuenta. Nunca pasa por nosotros.</li>
          </ul>
        </div>
        <div className="precio-num">
          <b>5%</b>
          <span>de lo recuperado</span>
          <a className="boton negro-b" href="#demo">Probá la demo</a>
        </div>
      </div>
    </section>
  )
}

function Preguntas() {
  const qs = [
    ['¿Mis clientes se van a enojar?', 'Los mensajes son cordiales y van en nombre de tu empresa. Arrancamos con un recordatorio amable y subimos el tono de a poco. Podés pausar a cualquier cliente cuando quieras.'],
    ['¿Tengo que cambiar mi sistema?', 'No. Alcanza con exportar un Excel o CSV con tus facturas pendientes.'],
    ['¿Ustedes cobran la plata?', 'No. Tu cliente te transfiere a vos, como siempre. Nosotros hacemos el seguimiento y te facturamos el 5% de lo recuperado.'],
    ['¿Qué pasa si un cliente no paga?', 'No pagás nada por esa factura. Te pasamos el historial completo de mensajes y respuestas para que decidas el próximo paso.'],
    ['¿Sirve para cuotas o consumidores?', 'Está pensado para facturas entre empresas, no para cobros recurrentes ni deudas de consumidores.'],
  ]
  return (
    <section className="sec" id="preguntas">
      <div className="ancho">
        <h2 className="titulo">Preguntas frecuentes</h2>
        <div className="faq">
          {qs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
