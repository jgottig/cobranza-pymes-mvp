import React, { useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, HISTORIA, PCT, pesos, rellenar } from './data.js'
import { CargaFacturas } from './Carga.jsx'
import Alta from './Alta.jsx'
import Panel from './Panel.jsx'

const BASE = import.meta.env.BASE_URL

// TODO: poner acá el link de la página de reservas de Google Calendar (agenda de citas de 15 minutos).
// Mientras esté vacío, el botón muestra un aviso y no lleva a ningún lado.
const AGENDA_URL = ''

const VISTAS = { '#empezar': 'alta', '#panel': 'panel' }
const vistaActual = () => (typeof window !== 'undefined' && VISTAS[window.location.hash]) || 'inicio'

export default function App() {
  const [vista, setVista] = useState(vistaActual())
  useEffect(() => {
    const cambio = () => {
      const ahora = vistaActual()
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
  }, [])

  if (vista !== 'inicio') {
    return (
      <>
        <Cabecera volver />
        <main>{vista === 'alta' ? <Alta /> : <Panel />}</main>
        <Pie />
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
        <Demo />
        <Agenda />
      </main>
      <Pie />
      <nav className="barra-movil" aria-label="Accesos rápidos">
        <a href="#empezar">Empezá ahora</a>
        <a href="#agenda">Agendá 15 min</a>
      </nav>
    </>
  )
}

function Pie() {
  return (
    <footer className="pie">
      <div className="ancho">
        <b className="logo">cobranza<span>pyme</span></b>
        <p>Sitio de demostración. Empresas, montos y contactos ficticios: no se envía ningún mensaje real. <a href="#panel">Ver un panel de ejemplo</a>.</p>
      </div>
    </footer>
  )
}

function Cabecera({ volver }) {
  return (
    <header className="cab">
      <div className="ancho cab-in">
        <a className="logo" href="#top">cobranza<span>pyme</span></a>
        {volver ? (
          <nav className="menu"><a className="cta-mini" href="#top">Volver al inicio</a></nav>
        ) : (
        <nav className="menu">
          <a href="#comparacion">Comparación</a>
          <a href="#demo">Demo</a>
          <a href="#agenda">Agendá 15 min</a>
          <a className="ingresar" href="#panel">Ingresar</a>
          <a className="cta-mini" href="#empezar">Empezá ahora</a>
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
          <p className="kicker antes">Antes de la mora y de la vía legal</p>
          <h1>Gestionamos el cobro de tus facturas vencidas. <em>Pagás {PCT} solo si cobrás.</em></h1>
          <p className="lead">
            Subís tu Excel y hacemos el seguimiento en tu nombre: emails, WhatsApp y una llamada. Tu cliente te paga directo a vos: la plata nunca pasa por nosotros.
          </p>
          <div className="acciones">
            <a className="boton lima" href="#empezar">Empezá ahora</a>
            <a className="boton linea-b" href="#agenda">Agendá 15 minutos</a>
          </div>
          <p className="garantias">Sin abono · Sin permanencia · <a href="#demo">o probá la demo primero</a></p>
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
      <div className="fac-monto">{pesos(1320000)}</div>
      <div className="sellos">
        <span className="sello rojo">Vencida hace 44 días</span>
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
    { cuando: 'Primeras semanas después del vencimiento', quien: 'Nosotros', que: 'Recordatorios amables por email, WhatsApp y una llamada, en nombre de tu empresa. La relación con tu cliente queda intacta.', aca: true },
    { cuando: 'Si la deuda sigue', quien: 'Cobranza de deudores en mora', que: 'Agencias que reclaman deudas atrasadas. Tono más duro y más tensión con tu cliente.' },
    { cuando: 'Último recurso', quien: 'Vía legal', que: 'Carta documento, abogados y juicio. Más tiempo y más costo.' },
  ]
  return (
    <section className="sec" id="antes">
      <div className="ancho">
        <h2 className="titulo">Llegamos antes de que la deuda se complique</h2>
        <p className="sub">
          No somos una agencia de cobranza de deudores en mora ni un estudio jurídico. Somos un reclamo automático y cordial en los primeros días después del vencimiento, para que tus facturas no lleguen a esas instancias.
        </p>
        <ol className="etapas">
          {etapas.map((e) => (
            <li key={e.quien} className={e.aca ? 'aca' : ''}>
              {e.aca && <span className="etiqueta-aca">Acá estamos</span>}
              <small>{e.cuando}</small>
              <b>{e.quien}</b>
              <p>{e.que}</p>
            </li>
          ))}
        </ol>
        <p className="chico">Si una factura no se cobra en nuestro ciclo, tenés todo el historial de mensajes y decidís vos el próximo paso.</p>
      </div>
    </section>
  )
}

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
        <p className="sub">Descontarla en un banco o financiera cuesta intereses aunque tu cliente pague. Con nosotros pagás {PCT} de lo que tu cliente pague en los 60 días desde el primer mensaje.</p>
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
              <span>Gestionar el cobro con nosotros ({PCT})</span>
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

function Demo() {
  const [empresa, setEmpresa] = useState('Tu Empresa SRL')
  const [elegida, setElegida] = useState(0)
  const [vuelta, setVuelta] = useState(0)
  return (
    <section className="sec demo" id="demo">
      <div className="ancho">
        <h2 className="titulo">Probá con tu Excel</h2>
        <p className="sub">Se lee solo en tu navegador: no se guarda ni se envía a ningún lado.</p>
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
          <a className="boton lima" href="#empezar">O empezá ahora, sin llamadas</a>
        </div>
      </div>
    </section>
  )
}
