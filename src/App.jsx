import React, { useEffect, useMemo, useState } from 'react'
import {
  COMISION, VENTANA_DIAS, ESCALERA, hoy, sumarDias, diasEntre, pesos, fecha, rellenar,
  facturasDeEjemplo, primerMensaje, esRecuperada, agruparDeudores,
} from './data.js'

const VISTAS = [
  ['inicio', 'Inicio'],
  ['cargar', 'Cargar facturas'],
  ['panel', 'Panel'],
  ['recupero', 'Recupero'],
]

function useVista() {
  const leer = () => {
    const h = location.hash.replace('#', '')
    return VISTAS.some(([k]) => k === h) ? h : 'inicio'
  }
  const [vista, setVista] = useState(leer)
  useEffect(() => {
    const on = () => { setVista(leer()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return vista
}

export default function App() {
  const vista = useVista()
  const [facturas, setFacturas] = useState(facturasDeEjemplo)
  const [empresa, setEmpresa] = useState('Climatización Paraná SRL')
  const [origen, setOrigen] = useState('ejemplo')

  const marcarPagada = (ids) =>
    setFacturas((fs) => fs.map((f) => (ids.includes(f.id) ? { ...f, pagadaEl: hoy() } : f)))

  return (
    <>
      <header className="top">
        <a className="marca" href="#inicio">Cobranza Pyme</a>
        <nav className="scroll">
          {VISTAS.map(([k, t]) => (
            <a key={k} href={'#' + k} aria-current={vista === k ? 'page' : undefined}>{t}</a>
          ))}
        </nav>
      </header>
      <div className="aviso">Demo con datos de ejemplo. No se envían emails, WhatsApp ni llamadas reales.</div>
      <main>
        {vista === 'inicio' && <Inicio />}
        {vista === 'cargar' && (
          <Cargar
            empresa={empresa}
            setEmpresa={setEmpresa}
            onListo={(fs, o) => { setFacturas(fs); setOrigen(o); location.hash = 'panel' }}
          />
        )}
        {vista === 'panel' && <Panel facturas={facturas} empresa={empresa} origen={origen} marcarPagada={marcarPagada} />}
        {vista === 'recupero' && <Recupero facturas={facturas} />}
      </main>
      <footer>
        <p>Cobranza Pyme es un nombre provisorio para esta demo. Todas las empresas, CUIT, montos y contactos son ficticios.</p>
      </footer>
    </>
  )
}

/* ---------------- Inicio ---------------- */

function Inicio() {
  const ejemplo = 1_000_000
  return (
    <>
      <section className="hero">
        <div className="hero-txt">
          <h1>Cobrá tus facturas vencidas sin perseguir a nadie</h1>
          <p className="bajada">
            Subís tu lista de facturas y nosotros hacemos el seguimiento con tus clientes: primero un email, después
            WhatsApp y, si hace falta, una llamada. Vos solo mirás cómo entra la plata.
          </p>
          <div className="botones">
            <a className="btn" href="#cargar">Probá la demo</a>
            <a className="btn sec" href="#panel">Ver un panel de ejemplo</a>
          </div>
          <p className="chico">Pensado para pymes de 5 a 50 personas que facturan a otras empresas.</p>
        </div>
        <EscaleraVisual />
      </section>

      <section className="banda">
        <h2>Cómo funciona</h2>
        <ol className="pasos">
          <li><b>Subís tus facturas.</b> Un Excel o CSV con cliente, número, monto y vencimiento. Más adelante, conexión directa con tu sistema.</li>
          <li><b>Detectamos quién está atrasado.</b> Ordenamos deudores por monto y días de atraso, en un solo panel.</li>
          <li><b>Hacemos el seguimiento por vos.</b> Una escalera de mensajes cordiales, en tu nombre, que sube de tono de a poco.</li>
          <li><b>Tus clientes te pagan a vos.</b> La plata va directo a tu cuenta. Nunca pasa por nosotros.</li>
        </ol>
      </section>

      <section className="precio">
        <div>
          <h2>Pagás solo si cobrás</h2>
          <p>Sin abono mensual y sin costo de alta. Cobramos un porcentaje fijo de lo que recuperamos.</p>
          <ul className="lista">
            <li>Cuenta como recuperada si el cliente paga dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje.</li>
            <li>Lo verificamos comparando tu lista de facturas cada mes.</li>
            <li>Si no recuperamos nada, no pagás nada.</li>
          </ul>
        </div>
        <div className="precio-caja">
          <span className="grande">5%</span>
          <span>de lo recuperado</span>
          <hr />
          <p className="chico">Ejemplo: si recuperamos {pesos(ejemplo)}, cobrás {pesos(ejemplo)} de tu cliente y nos pagás {pesos(ejemplo * COMISION)}.</p>
        </div>
      </section>

      <section className="banda">
        <h2>Preguntas frecuentes</h2>
        <div className="faq">
          {[
            ['¿Mis clientes se van a enojar?', 'Los mensajes son cordiales y van en nombre de tu empresa. Arrancamos con un recordatorio amable y subimos el tono de a poco. Podés pausar la secuencia de cualquier cliente cuando quieras.'],
            ['¿Tengo que cambiar mi sistema de facturación?', 'No. Alcanza con exportar un Excel o CSV de tus facturas pendientes. Para empezar, ni siquiera hace falta conectar nada.'],
            ['¿Ustedes cobran la plata?', 'No. Tu cliente te transfiere a vos, como siempre. Nosotros solo hacemos el seguimiento y te facturamos el 5% de lo recuperado.'],
            ['¿Qué pasa si un cliente no paga nunca?', 'A los 45 días te avisamos con el historial completo de mensajes y respuestas, para que decidas el próximo paso.'],
            ['¿Sirve para cuotas o abonos mensuales?', 'Está pensado para facturas puntuales entre empresas, no para cobros recurrentes a consumidores.'],
          ].map(([q, a]) => (
            <details key={q}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>
    </>
  )
}

function EscaleraVisual() {
  const pasos = ESCALERA.filter((p) => !p.proximamente && p.canal !== 'Aviso a vos')
  return (
    <div className="esc-visual" aria-label="Escalera de recordatorios">
      {pasos.map((p, i) => (
        <div key={i} className={'esc-paso c-' + claseCanal(p.canal)} style={{ marginInlineStart: i * 6 + '%' }}>
          <span className="esc-dia">Día {p.dia}</span>
          <span className="esc-canal">{p.canal}</span>
          <span className="esc-tit">{p.titulo}</span>
        </div>
      ))}
      <div className="burbuja">
        <span className="chico">WhatsApp · día 8</span>
        Hola, ¿qué tal? Te escribo de Climatización Paraná por la factura A-0001-00001251. ¿Me confirmás cuándo la pueden pagar?
      </div>
    </div>
  )
}

const claseCanal = (c) => ({ Email: 'email', WhatsApp: 'wa', Llamada: 'tel', 'Voz IA': 'ia', 'Aviso a vos': 'vos' }[c])

/* ---------------- Cargar ---------------- */

const COLUMNAS = ['cliente', 'cuit', 'email', 'telefono', 'factura', 'monto', 'vencimiento']
const CSV_EJEMPLO = `cliente,cuit,email,telefono,factura,monto,vencimiento
Distribuidora Los Álamos SRL,30-71234567-1,administracion@losalamos.example,+54 9 341 555-0101,A-0001-00001234,845000,15/10/2026
Metalúrgica Funes SA,30-70987654-2,pagos@metfunes.example,+54 9 341 555-0102,A-0001-00001251,1320000,02/11/2026
Imprenta Pellegrini,20-28765432-3,imprenta@pellegrini.example,+54 9 341 555-0103,B-0002-00000388,212500,20/11/2026`

// SheetJS se carga recién cuando alguien sube un archivo, desde cdnjs, para que la página abra rápido
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
let xlsxPromesa = null
function cargarXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX)
  if (!xlsxPromesa) {
    xlsxPromesa = new Promise((ok, mal) => {
      const s = document.createElement('script')
      s.src = XLSX_URL
      s.onload = () => (window.XLSX ? ok(window.XLSX) : mal(new Error('sin XLSX')))
      s.onerror = () => { xlsxPromesa = null; mal(new Error('no cargó')) }
      document.head.appendChild(s)
    })
  }
  return xlsxPromesa
}

const normal = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()
const ALIAS = {
  cliente: ['cliente', 'razon social', 'deudor', 'empresa'],
  cuit: ['cuit'],
  email: ['email', 'mail', 'correo'],
  telefono: ['telefono', 'tel', 'celular', 'whatsapp'],
  factura: ['factura', 'nro factura', 'numero', 'comprobante', 'nro'],
  monto: ['monto', 'importe', 'total', 'saldo'],
  vencimiento: ['vencimiento', 'vto', 'fecha vencimiento', 'vence'],
}

function aFecha(v) {
  if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate())
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400000) + new Date().getTimezoneOffset() * 60000)
  const m = String(v).trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/)
  if (m) return new Date(+(m[3].length === 2 ? '20' + m[3] : m[3]), +m[2] - 1, +m[1])
  const iso = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3])
  return null
}

function aMonto(v) {
  if (typeof v === 'number') return v
  let s = String(v).replace(/[$\s]/g, '')
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.')
  else s = s.replace(/[.,](?=\d{3}\b)/g, '')
  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

export function leerFilas(filas) {
  if (!filas.length) return { facturas: [], errores: ['El archivo está vacío.'] }
  const cab = Object.keys(filas[0])
  const mapa = {}
  for (const [campo, alias] of Object.entries(ALIAS)) {
    const c = cab.find((h) => alias.includes(normal(h)))
    if (c) mapa[campo] = c
  }
  const faltan = ['cliente', 'factura', 'monto', 'vencimiento'].filter((c) => !mapa[c])
  if (faltan.length) return { facturas: [], errores: ['Faltan columnas: ' + faltan.join(', ') + '.'] }
  const errores = []
  const facturas = []
  filas.forEach((r, i) => {
    const monto = aMonto(r[mapa.monto])
    const venc = aFecha(r[mapa.vencimiento])
    if (!r[mapa.cliente] || monto == null || !venc) {
      errores.push(`Fila ${i + 2}: falta el cliente, el monto o una fecha válida.`)
      return
    }
    facturas.push({
      id: 'u' + i,
      cliente: String(r[mapa.cliente]).trim(),
      cuit: mapa.cuit ? String(r[mapa.cuit] ?? '') : '',
      email: mapa.email ? String(r[mapa.email] ?? '') : '',
      tel: mapa.telefono ? String(r[mapa.telefono] ?? '') : '',
      nro: String(r[mapa.factura]),
      monto,
      venc,
      pagadaEl: null,
    })
  })
  return { facturas, errores }
}

function Cargar({ empresa, setEmpresa, onListo }) {
  const [res, setRes] = useState(null)
  const [nombre, setNombre] = useState('')
  const [arrastrando, setArrastrando] = useState(false)
  const [copiado, setCopiado] = useState(false)

  const procesar = async (file) => {
    if (!file) return
    setNombre(file.name)
    try {
      const XLSX = await cargarXLSX()
      const buf = await file.arrayBuffer()
      // Los CSV se leen como texto UTF-8 y sin convertir fechas (así 02/11 es 2 de noviembre, no 11 de febrero)
      const wb = /\.csv$/i.test(file.name)
        ? XLSX.read(new TextDecoder('utf-8').decode(buf), { type: 'string', raw: true })
        : XLSX.read(buf, { type: 'array', cellDates: true })
      const hoja = wb.Sheets[wb.SheetNames[0]]
      setRes(leerFilas(XLSX.utils.sheet_to_json(hoja, { defval: '', raw: true })))
    } catch {
      setRes({ facturas: [], errores: ['No pudimos leer el archivo. Probá con un .xlsx o .csv, y revisá tu conexión a internet.'] })
    }
  }

  const copiar = async () => {
    try { await navigator.clipboard.writeText(CSV_EJEMPLO); setCopiado(true) } catch { setCopiado(false) }
  }

  const h = hoy()
  const vencidas = res ? res.facturas.filter((f) => f.venc < h) : []

  return (
    <section className="pagina">
      <h1>Cargá tus facturas pendientes</h1>
      <p className="bajada">Subí un Excel o CSV. En esta demo el archivo se lee en tu navegador y no se envía a ningún lado.</p>

      <label className="campo">
        Nombre de tu empresa (aparece en los mensajes)
        <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
      </label>

      <label
        className={'zona' + (arrastrando ? ' activa' : '')}
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => { e.preventDefault(); setArrastrando(false); procesar(e.dataTransfer.files[0]) }}
      >
        <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => procesar(e.target.files[0])} />
        <b>Arrastrá tu archivo acá o tocá para elegirlo</b>
        <span className="chico">.xlsx, .xls o .csv · una fila por factura</span>
        {nombre && <span className="chico">Archivo: {nombre}</span>}
      </label>

      {res && (
        <div className="resultado">
          {res.facturas.length > 0 && (
            <p><b>{res.facturas.length} facturas leídas</b>, {vencidas.length} vencidas por {pesos(vencidas.reduce((s, f) => s + f.monto, 0))}.</p>
          )}
          {res.errores.slice(0, 5).map((e) => <p key={e} className="error">{e}</p>)}
          {res.facturas.length > 0 && (
            <>
              <div className="scroll">
                <table>
                  <thead><tr><th>Cliente</th><th>Factura</th><th className="num">Monto</th><th>Vence</th></tr></thead>
                  <tbody>
                    {res.facturas.slice(0, 6).map((f) => (
                      <tr key={f.id}><td>{f.cliente}</td><td>{f.nro}</td><td className="num">{pesos(f.monto)}</td><td>{fecha(f.venc)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="btn" onClick={() => onListo(res.facturas, 'archivo')}>Ver mis deudores</button>
            </>
          )}
        </div>
      )}

      <div className="dos">
        <div className="tarjeta">
          <h2>¿No tenés un archivo a mano?</h2>
          <p>Usá nuestras facturas de ejemplo: 8 clientes ficticios de Rosario y alrededores.</p>
          <button className="btn" onClick={() => onListo(facturasDeEjemplo(), 'ejemplo')}>Usar datos de ejemplo</button>
        </div>
        <div className="tarjeta">
          <h2>Columnas que leemos</h2>
          <p className="chico">Obligatorias: cliente, factura, monto y vencimiento (dd/mm/aaaa). Opcionales: cuit, email y teléfono. Aceptamos nombres parecidos, como “razón social” o “importe”.</p>
          <pre>{COLUMNAS.join(',')}</pre>
          <button className="btn sec" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar un CSV de ejemplo'}</button>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Panel ---------------- */

const TRAMOS = [
  ['1 a 30 días', 1, 30],
  ['31 a 60 días', 31, 60],
  ['61 a 90 días', 61, 90],
  ['Más de 90', 91, Infinity],
]

function Panel({ facturas, empresa, origen, marcarPagada }) {
  const h = hoy()
  const deudores = useMemo(() => agruparDeudores(facturas, h), [facturas])
  const [abierto, setAbierto] = useState(null)
  const [pausados, setPausados] = useState({})
  const vencidas = deudores.flatMap((d) => d.facturas)
  const total = vencidas.reduce((s, f) => s + f.monto, 0)
  const promedio = vencidas.length ? Math.round(vencidas.reduce((s, f) => s + diasEntre(f.venc, h), 0) / vencidas.length) : 0
  const porTramo = TRAMOS.map(([t, a, b]) => {
    const fs = vencidas.filter((f) => { const d = diasEntre(f.venc, h); return d >= a && d <= b })
    return [t, fs.reduce((s, f) => s + f.monto, 0), fs.length]
  })
  const max = Math.max(1, ...porTramo.map((t) => t[1]))
  const sel = deudores.find((d) => d.cliente === abierto)

  if (!deudores.length) {
    return (
      <section className="pagina">
        <h1>No hay facturas vencidas</h1>
        <p>En tu lista no hay facturas vencidas sin pagar. <a href="#cargar">Cargá otro archivo</a>.</p>
      </section>
    )
  }

  return (
    <section className="pagina">
      <h1>Tenés {pesos(total)} vencidos en {deudores.length} clientes</h1>
      <p className="bajada">{origen === 'ejemplo' ? 'Datos de ejemplo.' : 'Datos de tu archivo.'} Tocá un cliente para ver su secuencia de recordatorios.</p>

      <div className="kpis">
        <div><span>Total vencido</span><b>{pesos(total)}</b></div>
        <div><span>Facturas vencidas</span><b>{vencidas.length}</b></div>
        <div><span>Clientes atrasados</span><b>{deudores.length}</b></div>
        <div><span>Atraso promedio</span><b>{promedio} días</b></div>
      </div>

      <h2>Cuánto hace que vencieron</h2>
      <div className="barras">
        {porTramo.map(([t, m, n]) => (
          <div key={t} className="barra">
            <span className="b-et">{t}</span>
            <span className="b-pista"><span className="b-llena" style={{ width: (m / max) * 100 + '%' }} /></span>
            <span className="b-val">{pesos(m)} · {n}</span>
          </div>
        ))}
      </div>

      <h2>Clientes atrasados</h2>
      <table className="stack deudores">
        <thead><tr><th>Cliente</th><th className="num">Debe</th><th>Atraso</th><th>Etapa actual</th><th></th></tr></thead>
        <tbody>
          {deudores.map((d) => {
            const paso = ESCALERA[d.etapa]
            return (
              <tr key={d.cliente} className={abierto === d.cliente ? 'activo' : ''}>
                <td><b>{d.cliente}</b><br /><span className="chico">{d.facturas.length} factura{d.facturas.length > 1 ? 's' : ''}</span></td>
                <td className="num">{pesos(d.total)}</td>
                <td><span className={'atraso ' + (d.atraso > 60 ? 'alto' : d.atraso > 30 ? 'medio' : '')}>{d.atraso} días</span></td>
                <td>
                  {pausados[d.cliente] ? <span className="chip">Pausada</span>
                    : paso ? <span className={'chip c-' + claseCanal(paso.canal)}>{paso.canal} · {paso.titulo}</span>
                    : <span className="chip">Empieza en {3 - d.atraso} {3 - d.atraso === 1 ? 'día' : 'días'}</span>}
                </td>
                <td><button className="btn sec mini" onClick={() => setAbierto(abierto === d.cliente ? null : d.cliente)}>{abierto === d.cliente ? 'Cerrar' : 'Ver secuencia'}</button></td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {sel && (
        <Detalle
          d={sel}
          empresa={empresa}
          pausado={!!pausados[sel.cliente]}
          togglePausa={() => setPausados((p) => ({ ...p, [sel.cliente]: !p[sel.cliente] }))}
          pagar={() => { marcarPagada(sel.facturas.map((f) => f.id)); setAbierto(null) }}
        />
      )}
    </section>
  )
}

function Detalle({ d, empresa, pausado, togglePausa, pagar }) {
  const f = d.masVieja
  const h = hoy()
  const vars = {
    cliente: d.cliente,
    empresa: empresa || 'tu empresa',
    nro: f.nro,
    monto: pesos(f.monto),
    venc: fecha(f.venc),
  }
  return (
    <div className="detalle" id="detalle">
      <div className="det-cab">
        <div>
          <h2>{d.cliente}</h2>
          <p className="chico">CUIT {d.cuit || '—'} · {d.email || 'sin email'} · {d.tel || 'sin teléfono'}</p>
        </div>
        <div className="botones">
          <button className="btn sec" onClick={togglePausa}>{pausado ? 'Reanudar secuencia' : 'Pausar secuencia'}</button>
          <button className="btn" onClick={pagar}>Simular que pagó</button>
        </div>
      </div>

      <div className="scroll">
        <table>
          <thead><tr><th>Factura</th><th className="num">Monto</th><th>Venció</th><th>Atraso</th></tr></thead>
          <tbody>
            {d.facturas.map((x) => (
              <tr key={x.id}><td>{x.nro}</td><td className="num">{pesos(x.monto)}</td><td>{fecha(x.venc)}</td><td>{diasEntre(x.venc, h)} días</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Secuencia de recordatorios</h3>
      <p className="chico">
        {d.inicio ? `Primer mensaje: ${fecha(d.inicio)}. ` : 'Todavía no empezó: arrancamos 3 días después del vencimiento. '}
        Los textos usan la factura más antigua. Si el cliente responde o paga, la secuencia se corta sola.
      </p>
      <ol className="linea">
        {ESCALERA.map((p, i) => {
          const cuando = d.inicio ? sumarDias(d.inicio, p.dia) : null
          const estado = pausado ? 'pausado' : p.proximamente ? 'pronto' : i <= d.etapa ? 'hecho' : i === ESCALERA.findIndex((q, j) => j > d.etapa && !q.proximamente) ? 'siguiente' : 'futuro'
          const etiqueta = { hecho: 'Enviado', siguiente: 'Próximo', futuro: 'Programado', pronto: 'Próximamente', pausado: 'En pausa' }[estado]
          const dias = cuando ? Math.max(diasEntre(f.venc, cuando), 0) : diasEntre(f.venc, h)
          return (
            <li key={i} className={'paso ' + estado}>
              <div className="paso-cab">
                <span className={'chip c-' + claseCanal(p.canal)}>{p.canal}</span>
                <b>{p.titulo}</b>
                <span className="chico">Día {p.dia}{cuando ? ' · ' + fecha(cuando) : ''}</span>
                <span className={'estado ' + estado}>{etiqueta}</span>
              </div>
              <div className="msj">
                {p.asunto && <p className="asunto">Asunto: {rellenar(p.asunto, { ...vars, dias })}</p>}
                <p>{rellenar(p.texto, { ...vars, dias })}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ---------------- Recupero ---------------- */

function Recupero({ facturas }) {
  const h = hoy()
  const recuperadas = facturas.filter(esRecuperada).sort((a, b) => b.pagadaEl - a.pagadaEl)
  const fuera = facturas.filter((f) => f.pagadaEl && !esRecuperada(f))
  const total = recuperadas.reduce((s, f) => s + f.monto, 0)
  const comision = total * COMISION
  const meses = [2, 1, 0].map((k) => {
    const d = new Date(h.getFullYear(), h.getMonth() - k, 1)
    const m = recuperadas.filter((f) => f.pagadaEl.getFullYear() === d.getFullYear() && f.pagadaEl.getMonth() === d.getMonth())
    return [d.toLocaleDateString('es-AR', { month: 'long' }), m.reduce((s, f) => s + f.monto, 0)]
  })
  const max = Math.max(1, ...meses.map((m) => m[1]))

  return (
    <section className="pagina">
      <h1>Recuperaste {pesos(total)} y te quedan {pesos(total - comision)}</h1>
      <p className="bajada">Una factura cuenta como recuperada si tu cliente la paga dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje.</p>

      <div className="kpis tres">
        <div><span>Recuperado</span><b>{pesos(total)}</b></div>
        <div className="acento"><span>Nuestra comisión (5%)</span><b>{pesos(comision)}</b></div>
        <div><span>Te queda</span><b>{pesos(total - comision)}</b></div>
      </div>

      <h2>Recuperado por mes</h2>
      <div className="barras">
        {meses.map(([m, v]) => (
          <div key={m} className="barra">
            <span className="b-et">{m[0].toUpperCase() + m.slice(1)}</span>
            <span className="b-pista"><span className="b-llena verde" style={{ width: (v / max) * 100 + '%' }} /></span>
            <span className="b-val">{pesos(v)}</span>
          </div>
        ))}
      </div>

      <h2>Facturas recuperadas</h2>
      {recuperadas.length ? (
        <table className="stack">
          <thead><tr><th>Cliente</th><th>Factura</th><th className="num">Monto</th><th>Pagó a los</th><th className="num">Comisión</th></tr></thead>
          <tbody>
            {recuperadas.map((f) => (
              <tr key={f.id}>
                <td>{f.cliente}</td>
                <td>{f.nro}</td>
                <td className="num">{pesos(f.monto)}</td>
                <td>{diasEntre(primerMensaje(f, f.pagadaEl), f.pagadaEl)} días ({fecha(f.pagadaEl)})</td>
                <td className="num">{pesos(f.monto * COMISION)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Todavía no hay facturas recuperadas. En el <a href="#panel">panel</a> podés simular que un cliente pagó.</p>
      )}

      {fuera.length > 0 && (
        <p className="chico">
          {fuera.length === 1 ? '1 factura se pagó' : fuera.length + ' facturas se pagaron'} después de los {VENTANA_DIAS} días
          ({pesos(fuera.reduce((s, f) => s + f.monto, 0))}): no cuentan como recuperadas y no pagás comisión por ellas.
        </p>
      )}

      <div className="tarjeta">
        <h2>Cómo lo verificamos</h2>
        <ul className="lista">
          <li>Cada mes nos mandás tu lista de facturas actualizada (o la leemos de tu sistema).</li>
          <li>Comparamos con la lista anterior: las facturas que ya no figuran como pendientes se marcan como pagadas.</li>
          <li>Si el pago entró dentro de los {VENTANA_DIAS} días desde el primer mensaje, cuenta como recuperada.</li>
          <li>Tu cliente te paga a vos. Nosotros te facturamos solo el 5% de lo recuperado, una vez por mes.</li>
        </ul>
      </div>
    </section>
  )
}
