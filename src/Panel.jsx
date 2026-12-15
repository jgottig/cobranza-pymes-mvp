import React, { useCallback, useMemo, useState } from 'react'
import { COMISION, DIAS_INICIO, OPCIONES_INICIO, PCT, fecha, opcionInicio, pesos, textoInicio } from './data.js'
import { EMPRESA_DEMO, ESTADOS, FACTURAS } from './panelDatos.js'
import TableroReal, { IngresoReal } from './PanelReal.jsx'
import { cuentasReales, haySesion, salir as cerrarSesion } from './supabase.js'
import { linkAgenda } from './seo.js'

// Panel del cliente en MODO DEMO.
// No hay backend ni usuarios reales: "Entrar al tablero" solo cambia lo que se ve en esta página.
// No hay contraseña, no se guarda nada y al recargar vuelve al inicio.
// Con cuentas reales prendidas (ver supabase.js) aparece además el ingreso con email y contraseña,
// que abre el panel con datos de Supabase (PanelReal.jsx). La demo sigue igual.

const PAUSA_HORAS = 72
const dia = (d) => {
  const x = new Date()
  x.setHours(12, 0, 0, 0)
  x.setDate(x.getDate() + d)
  return x
}

function AvisoMuestra() {
  return (
    <p className="aviso-demo" role="note">
      <b>Datos de muestra. Nada es real.</b> Empresas, personas, cuentas y montos son inventados, y desde este panel no se envía ningún mensaje.
    </p>
  )
}

export default function Panel() {
  const [adentro, setAdentro] = useState(false)
  const [real] = useState(() => cuentasReales())
  const [conSesion, setConSesion] = useState(() => haySesion())
  const salirReal = useCallback(() => { cerrarSesion(); setConSesion(false) }, [])
  return (
    <section className="sec panel" id="panel">
      <div className="ancho">
        {conSesion ? <TableroReal salir={salirReal} />
          : adentro ? <Tablero salir={() => setAdentro(false)} />
          : <Ingreso entrar={() => setAdentro(true)} real={real} alEntrarReal={() => setConSesion(true)} />}
      </div>
    </section>
  )
}

function Ingreso({ entrar, real, alEntrarReal }) {
  return (
    <div className="ingreso">
      <p className="kicker">Panel de clientes</p>
      <h1 className="titulo">Mirá cómo se ve tu cuenta por dentro</h1>
      <p className="sub">Cada factura con su estado, los pagos que tenés que confirmar y qué le dijimos a cada cliente.</p>
      <AvisoMuestra />
      <button type="button" className="boton lima" onClick={entrar}>Entrar al tablero</button>
      <p className="chico">Es una cuenta de ejemplo para mostrar el panel: no pide contraseña y no se guarda nada.</p>
      {real && <IngresoReal alEntrar={alEntrarReal} />}
    </div>
  )
}

function Tablero({ salir }) {
  const [facturas, setFacturas] = useState(() => FACTURAS.map((f) => ({ ...f, historia: [...f.historia] })))
  const [filtro, setFiltro] = useState('todas')
  const [abierta, setAbierta] = useState(null)

  const cambiar = (id, cambio, evento) =>
    setFacturas((fs) => fs.map((f) => (f.id === id ? { ...f, ...cambio, historia: [...f.historia, [0, evento]] } : f)))

  const confirmar = (f) => {
    if (f.comprobante && !f.comprobante.ok) {
      const saldo = f.monto - 400000
      cambiar(f.id, { estado: 'reclamada', monto: saldo, cobradoParcial: 400000, comprobante: null, ultima: `Confirmaste $ 400.000. Seguimos con el saldo de ${pesos(saldo)}.` },
        `Confirmaste el pago parcial. El reclamo sigue por ${pesos(saldo)}.`)
    } else {
      cambiar(f.id, { estado: 'pagada', pagoDia: 0, comprobante: null, ultima: 'Confirmaste el pago.' }, 'Confirmaste el pago')
    }
  }
  const rechazar = (f) =>
    cambiar(f.id, { estado: 'reclamada', comprobante: null, ultima: 'No viste el pago en tu cuenta: el reclamo se reanudó.' },
      'No viste el pago en tu cuenta: reclamo reanudado')

  const resumen = useMemo(() => {
    const pagadas = facturas.filter((f) => f.estado === 'pagada')
    const cobrado = pagadas.reduce((s, f) => s + f.monto, 0) + facturas.reduce((s, f) => s + (f.cobradoParcial || 0), 0)
    const abiertas = facturas.filter((f) => f.estado !== 'pagada')
    const reclamadas = facturas.filter((f) => f.estado !== 'pendiente')
    return {
      aCobrar: abiertas.reduce((s, f) => s + f.monto, 0),
      abiertas: abiertas.length,
      cobrado,
      comision: Math.round(cobrado * COMISION),
      tasa: reclamadas.length ? Math.round((pagadas.length / reclamadas.length) * 100) : 0,
    }
  }, [facturas])

  const cuenta = (e) => facturas.filter((f) => f.estado === e).length
  const informadas = facturas.filter((f) => f.estado === 'informado')
  const lista = facturas.filter((f) => filtro === 'todas' || f.estado === filtro)

  return (
    <div className="tablero">
      <div className="tab-cab">
        <div>
          <p className="kicker">Panel · cuenta de ejemplo</p>
          <h1 className="tab-nombre">{EMPRESA_DEMO.nombre}</h1>
          <p className="chico">Empresa ficticia de ejemplo · hoy {fecha(dia(0))}</p>
        </div>
        <div className="tab-acc">
          <button type="button" className="boton linea-n" onClick={() => { setFacturas(FACTURAS.map((f) => ({ ...f, historia: [...f.historia] }))); setFiltro('todas'); setAbierta(null) }}>Reiniciar ejemplo</button>
          <button type="button" className="boton negro-b" onClick={salir}>Salir</button>
        </div>
      </div>
      <AvisoMuestra />

      <dl className="kpis">
        <div><dt>Por cobrar</dt><dd className="mono">{pesos(resumen.aCobrar)}</dd><span>{resumen.abiertas} facturas abiertas</span></div>
        <div><dt>Cobrado</dt><dd className="mono">{pesos(resumen.cobrado)}</dd><span>últimos 60 días</span></div>
        <div><dt>Comisión {PCT}</dt><dd className="mono">{pesos(resumen.comision)}</dd><span>solo sobre lo cobrado</span></div>
        <div><dt>Tasa de cobro</dt><dd className="mono">{resumen.tasa}%</dd><span>de las facturas reclamadas</span></div>
      </dl>

      <AjusteInicio />

      <div className="confirmar" id="para-confirmar">
        <h3>Para confirmar {informadas.length ? <span className="cuenta">{informadas.length}</span> : null}</h3>
        <p className="chico">
          Cuando un cliente dice "ya pagué", le pedimos el comprobante y pausamos el reclamo hasta {PAUSA_HORAS} horas. Vos confirmás con un toque. Si no confirmás a tiempo, el reclamo sigue solo.
        </p>
        {informadas.length === 0 && <p className="vacio">No hay pagos para confirmar.</p>}
        {informadas.map((f) => (
          <article className="tarjeta-conf" key={f.id}>
            <div className="tc-cab">
              <div>
                <b>{f.cliente}</b>
                <span className="chico"> · {f.factura}</span>
              </div>
              <b className="mono">{pesos(f.monto)}</b>
            </div>
            <p className="pausa">Reclamo en pausa · se reanuda en {f.pausaHoras} h si no confirmás</p>
            <Comprobante c={f.comprobante} />
            <div className="tc-acc">
              <button type="button" className="boton lima" onClick={() => confirmar(f)}>
                {f.comprobante && !f.comprobante.ok ? 'Confirmar pago parcial' : 'Confirmar pago'}
              </button>
              <button type="button" className="boton linea-n" onClick={() => rechazar(f)}>No lo veo en mi cuenta</button>
            </div>
          </article>
        ))}
      </div>

      <h3 className="sub-alta">Tus facturas</h3>
      <div className="filtros" role="group" aria-label="Filtrar por estado">
        <button type="button" className={filtro === 'todas' ? 'activo' : ''} aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>
          Todas <span>{facturas.length}</span>
        </button>
        {Object.entries(ESTADOS).map(([k, e]) => (
          <button type="button" key={k} className={filtro === k ? 'activo' : ''} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>
            {e.nombre} <span>{cuenta(k)}</span>
          </button>
        ))}
      </div>

      {lista.length === 0 && <p className="vacio">No hay facturas en este estado.</p>}
      <ul className="facturas">
        {lista.map((f) => (
          <li key={f.id} className="fila-fac">
            <button type="button" className="ff-cab" aria-expanded={abierta === f.id} onClick={() => setAbierta(abierta === f.id ? null : f.id)}>
              <span className="ff-quien">
                <b>{f.cliente}</b>
                <span className="chico">{f.factura} · vencida hace {-f.venc} días</span>
              </span>
              <span className="ff-der">
                <b className="mono">{pesos(f.monto)}</b>
                <Estado f={f} />
              </span>
              <span className="ff-ultima">{f.ultima}</span>
            </button>
            {abierta === f.id && <Detalle f={f} />}
          </li>
        ))}
      </ul>

      <div className="fin-alta">
        <h3>¿Querés esto para tus facturas?</h3>
        <p>Lo vemos en una reunión de 15 minutos con tus facturas. Pagás {PCT} solo de lo que cobres.</p>
        <div className="acciones">
          <a className="boton lima" {...linkAgenda}>Agendá 15 minutos</a>
        </div>
      </div>
    </div>
  )
}

function Estado({ f }) {
  const e = ESTADOS[f.estado]
  let extra = ''
  if (f.estado === 'promesa') extra = ` · ${fecha(dia(f.promesa))}`
  if (f.estado === 'informado') extra = ' · falta confirmar'
  return <span className={`estado ${e.clase}`}>{e.nombre}{extra}</span>
}

function Detalle({ f }) {
  const e = ESTADOS[f.estado]
  return (
    <div className="ff-det">
      <p className="chico"><b>{e.nombre}:</b> {e.que}{f.estado === 'promesa' ? ` Si no paga el ${fecha(dia(f.promesa))}, el reclamo sigue solo.` : ''}</p>
      {f.historia.length ? (
        <ol className="hist">
          {f.historia.map(([d, t], i) => (
            <li key={i}><span className="mono">{fecha(dia(d))}</span> {t}</li>
          ))}
        </ol>
      ) : (
        <p className="chico">Todavía no hay mensajes. El primer email sale el {fecha(dia(1))}.</p>
      )}
      {f.comprobante && <Comprobante c={f.comprobante} />}
    </div>
  )
}

function Comprobante({ c }) {
  if (!c) return null
  return (
    <div className={`comprobante ${c.ok ? 'ok' : 'revisar'}`}>
      <p className="cp-cab">
        <b>Revisión automática del comprobante</b>
        <span className={`estado ${c.ok ? 'e-paga' : 'e-disp'}`}>{c.ok ? 'Parece válido' : 'Revisar'}</span>
      </p>
      <p className="chico">Archivo: {c.archivo} (ejemplo)</p>
      <ul>
        {c.checks.map(([q, r, ok]) => (
          <li key={q} className={ok ? 'si' : 'no'}>
            <span aria-hidden="true">{ok ? '✓' : '!'}</span>
            <span><b>{q}:</b> {r}</span>
          </li>
        ))}
      </ul>
      <p className="veredicto">{c.veredicto}</p>
    </div>
  )
}

// Ajuste: cuántos días después del vencimiento empezamos a reclamar. En la demo solo cambia esta página.
function AjusteInicio() {
  const [dias, setDias] = useState(DIAS_INICIO)
  const [cambiado, setCambiado] = useState(false)
  return (
    <div className="ajuste" id="ajuste-inicio">
      <label htmlFor="p-inicio">
        <b>Cuándo empezamos a reclamar, desde el vencimiento</b>
        <span className="chico">Vale para cada factura, vencida o por vencer.</span>
      </label>
      <select id="p-inicio" value={dias} onChange={(e) => { setDias(Number(e.target.value)); setCambiado(true) }}>
        {OPCIONES_INICIO.map((n) => <option key={n} value={n}>{opcionInicio(n)}{n === DIAS_INICIO ? ' (recomendado)' : ''}</option>)}
      </select>
      {cambiado && <p className="chico ok-ajuste" role="status">Listo: empezamos a reclamar {textoInicio(dias)}. (En la cuenta de ejemplo no se guarda.)</p>}
    </div>
  )
}
