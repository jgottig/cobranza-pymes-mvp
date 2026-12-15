import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, DIAS_INICIO, OPCIONES_INICIO, PCT, fecha, opcionInicio, pesos, textoInicio } from './data.js'
import { EMPRESA_DEMO, ESTADOS, FACTURAS } from './panelDatos.js'
import TableroReal, { IngresoReal } from './PanelReal.jsx'
import { cuentasReales, haySesion, salir as cerrarSesion } from './supabase.js'
import { linkAgenda } from './seo.js'

// Panel del cliente: CUENTA DE EJEMPLO (usuario "test").
// No hay backend: el usuario y la contraseña solo abren esta vista con datos inventados.
// La contraseña no está escrita en el código: se compara su huella SHA-256.
// No se guarda nada (ni cookies ni almacenamiento del navegador) y al recargar se cierra.
// Desde acá no sale ningún mensaje: "Generar reclamo" solo cambia lo que se ve.
// Con cuentas reales prendidas (ver supabase.js) aparece además el ingreso con email y contraseña,
// que abre el panel con datos de Supabase (PanelReal.jsx).

const USUARIO_DEMO = EMPRESA_DEMO.usuario
const HUELLA_DEMO = '786ffd852910dc25198b6a77d4580ab5b72690fb43506ac5edd945cfeebfd4c5'
const PAUSA_HORAS = 72

const dia = (d) => {
  const x = new Date()
  x.setHours(12, 0, 0, 0)
  x.setDate(x.getDate() + d)
  return x
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const mismoMes = (a, b) => a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
const nFacturas = (n) => `${n} ${n === 1 ? 'factura' : 'facturas'}`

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

/* ---------------- Ingreso ---------------- */

function Ingreso({ entrar, real, alEntrarReal }) {
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const enviar = (e) => {
    e.preventDefault()
    if (usuario.trim().toLowerCase() === USUARIO_DEMO && sha256(clave) === HUELLA_DEMO) entrar()
    else setError('El usuario o la contraseña no coinciden.')
  }
  return (
    <div className="ingreso">
      <p className="kicker">Panel de clientes</p>
      <h1 className="titulo">Ingresá a tu panel</h1>
      <form className="login" onSubmit={enviar} noValidate>
        <label className="campo" htmlFor="l-usuario">
          Usuario
          <input id="l-usuario" name="username" autoComplete="username" autoCapitalize="none" spellCheck="false"
            value={usuario} onChange={(e) => { setUsuario(e.target.value); setError('') }} />
        </label>
        <label className="campo" htmlFor="l-clave">
          Contraseña
          <input id="l-clave" name="password" type="password" autoComplete="current-password"
            value={clave} onChange={(e) => { setClave(e.target.value); setError('') }} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="boton lima">Ingresar</button>
      </form>
      <p className="chico">¿Todavía no tenés cuenta? <a {...linkAgenda}>Agendá 15 minutos</a> y te mostramos el panel con tus facturas.</p>
      {real && <IngresoReal alEntrar={alEntrarReal} />}
    </div>
  )
}

/* ---------------- Tablero simple ---------------- */

const copiar = () => FACTURAS.map((f) => ({ ...f, historia: [...f.historia] }))
// Primero lo que necesita algo de vos, después lo que está en curso y al final lo cobrado
const ORDEN = { informado: 0, pendiente: 1, disputa: 2, sinrespuesta: 3, promesa: 4, reclamada: 5, pagada: 6 }

function Tablero({ salir }) {
  const [facturas, setFacturas] = useState(copiar)
  const [abierta, setAbierta] = useState(null)
  const [cifra, setCifra] = useState(null) // qué número de arriba tiene el detalle abierto
  const [aviso, setAviso] = useState('')
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const cambiar = (id, cambio, ...eventos) =>
    setFacturas((fs) => fs.map((f) => (f.id === id ? { ...f, ...cambio, historia: [...f.historia, ...eventos.map((t) => [0, t])] } : f)))

  const generarReclamo = (f) => {
    cambiar(f.id, { estado: 'reclamada', inicio: 0, ultima: 'Generaste el reclamo: el email 1 sale hoy.' },
      'Generaste el reclamo desde el panel', 'Email 1: aviso de factura pendiente · en cola')
    setAviso(`Listo: el reclamo a ${f.cliente} empezó hoy con el email 1. En esta cuenta de ejemplo no se envía nada.`)
    timers.current.push(setTimeout(() => setFacturas((fs) => fs.map((x) => (x.id === f.id
      ? { ...x, ultima: x.estado === 'reclamada' ? 'Generaste el reclamo: el email 1 ya salió.' : x.ultima, historia: x.historia.map(([d, t]) => [d, t.replace(' · en cola', ' · enviado')]) } : x))), 1500))
  }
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

  const r = useMemo(() => {
    const hoy = dia(0)
    const abiertas = facturas.filter((f) => f.estado !== 'pagada')
    const reclamadas = facturas.filter((f) => f.estado !== 'pendiente')
    // Cada pago con su fecha: facturas pagadas y pagos parciales confirmados
    const pagos = [
      ...facturas.filter((f) => f.estado === 'pagada').map((f) => ({ f, monto: f.monto, d: dia(f.pagoDia || 0) })),
      ...facturas.filter((f) => f.cobradoParcial).map((f) => ({ f, monto: f.cobradoParcial, d: dia(0), parcial: true })),
    ]
    const cobrado = pagos.reduce((s, p) => s + p.monto, 0)
    const reclamado = reclamadas.reduce((s, f) => s + f.monto + (f.cobradoParcial || 0), 0)
    const delMes = pagos.filter((p) => mismoMes(p.d, hoy)).sort((a, b) => a.d - b.d)
    const cobradoMes = delMes.reduce((s, p) => s + p.monto, 0)
    return {
      aCobrar: abiertas.reduce((s, f) => s + f.monto, 0),
      abiertas: abiertas.length,
      cobrado, reclamado,
      pct: reclamado ? Math.round((cobrado / reclamado) * 100) : 0,
      pagadas: facturas.filter((f) => f.estado === 'pagada').length,
      reclamadas: reclamadas.length,
      delMes, cobradoMes,
      comisionMes: Math.round(cobradoMes * COMISION),
      mes: MESES[hoy.getMonth()],
      cierre: new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1),
    }
  }, [facturas])

  const lista = [...facturas].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado])
  const informadas = facturas.filter((f) => f.estado === 'informado')
  const abrir = (id) => setAbierta(abierta === id ? null : id)
  const verCifra = (c) => setCifra(cifra === c ? null : c)

  return (
    <div className="tablero simple">
      <div className="tab-cab">
        <div>
          <p className="kicker">Panel de clientes</p>
          <h1 className="tab-nombre">{EMPRESA_DEMO.nombre}</h1>
          <p className="chico">Cuenta de ejemplo con datos inventados · hoy {fecha(dia(0))}</p>
        </div>
        <div className="tab-acc">
          <button type="button" className="boton negro-b" onClick={salir}>Salir</button>
        </div>
      </div>

      <div className="p-cifras">
        <button type="button" className={`cifra${cifra === 'cobrar' ? ' activa' : ''}`} aria-expanded={cifra === 'cobrar'} onClick={() => verCifra('cobrar')}>
          <span className="cf-t">Por cobrar</span>
          <b className="cf-n">{pesos(r.aCobrar)}</b>
          <span className="cf-s">{nFacturas(r.abiertas)} abiertas</span>
        </button>
        <button type="button" className={`cifra${cifra === 'recupero' ? ' activa' : ''}`} aria-expanded={cifra === 'recupero'} onClick={() => verCifra('recupero')}>
          <span className="cf-t">Recuperado</span>
          <b className="cf-n">{r.pct}%</b>
          <span className="cf-s">{pesos(r.cobrado)} cobrados</span>
        </button>
        <button type="button" className={`cifra pago${cifra === 'pago' ? ' activa' : ''}`} aria-expanded={cifra === 'pago'} onClick={() => verCifra('pago')}>
          <span className="cf-t">Tu pago de {r.mes}</span>
          <b className="cf-n">{pesos(r.comisionMes)}</b>
          <span className="cf-s">aproximado · {PCT} de lo cobrado</span>
        </button>
      </div>

      {cifra === 'cobrar' && (
        <div className="cifra-det">
          <p>Son las facturas que todavía no te pagaron, incluidas las que están por empezar. Tocá cualquiera de la lista para ver en qué está.</p>
        </div>
      )}
      {cifra === 'recupero' && (
        <div className="cifra-det">
          <p>De {pesos(r.reclamado)} que reclamamos, tus clientes ya te pagaron <b>{pesos(r.cobrado)}</b> ({r.pagadas} de {r.reclamadas} facturas pagadas completas). La plata entró directo a tu cuenta.</p>
        </div>
      )}
      {cifra === 'pago' && (
        <div className="cifra-det">
          <p>Es una cuenta aproximada de lo que nos pagarías por {r.mes}: el {PCT} de los pagos de este mes. El {fecha(r.cierre)} te mandamos el detalle y tenés 5 días hábiles para revisarlo antes de que te facturemos.</p>
          {r.delMes.length ? (
            <table className="tabla-pago">
              <thead><tr><th scope="col">Cliente</th><th scope="col">Cobrado</th><th scope="col">{PCT}</th></tr></thead>
              <tbody>
                {r.delMes.map((p) => (
                  <tr key={p.f.id + (p.parcial ? '-p' : '')}>
                    <td>{p.f.cliente}<span className="chico"> · {fecha(p.d)}{p.parcial ? ' · pago parcial' : ''}</span></td>
                    <td className="mono">{pesos(p.monto)}</td>
                    <td className="mono">{pesos(p.monto * COMISION)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th scope="row">Total</th><td className="mono">{pesos(r.cobradoMes)}</td><td className="mono"><b>{pesos(r.comisionMes)}</b></td></tr></tfoot>
            </table>
          ) : <p className="vacio">Todavía no hay pagos este mes.</p>}
        </div>
      )}

      {informadas.length > 0 && (
        <button type="button" className="atencion" onClick={() => { setAbierta(informadas[0].id); setCifra(null) }}>
          <span className="cuenta">{informadas.length}</span>
          {informadas.length === 1 ? 'cliente dice que ya pagó: falta que lo confirmes' : 'clientes dicen que ya pagaron: falta que lo confirmes'}
          <span className="ver">Ver</span>
        </button>
      )}
      {aviso && <p className="ok-ajuste" role="status">{aviso}</p>}

      <h2 className="sub-alta">Tus facturas</h2>
      <ul className="facturas">
        {lista.map((f) => (
          <li key={f.id} className={`fila-fac${abierta === f.id ? ' abierta' : ''}`}>
            <button type="button" className="ff-cab" aria-expanded={abierta === f.id} onClick={() => abrir(f.id)}>
              <span className="ff-quien">
                <b>{f.cliente}</b>
                <span className="chico">{f.factura} · vencida hace {-f.venc} {f.venc === -1 ? 'día' : 'días'}</span>
              </span>
              <span className="ff-der">
                <b className="mono">{pesos(f.monto)}</b>
                <Estado f={f} />
              </span>
            </button>
            {abierta === f.id && (
              <Detalle f={f} generarReclamo={generarReclamo} confirmar={confirmar} rechazar={rechazar} />
            )}
          </li>
        ))}
      </ul>

      <details className="ajustes">
        <summary>Ajustes</summary>
        <AjusteInicio />
      </details>
    </div>
  )
}

function Estado({ f }) {
  const e = ESTADOS[f.estado]
  let extra = ''
  if (f.estado === 'promesa') extra = ` · ${fecha(dia(f.promesa))}`
  return <span className={`estado ${e.clase}`}>{e.nombre}{extra}</span>
}

function Detalle({ f, generarReclamo, confirmar, rechazar }) {
  const [verHist, setVerHist] = useState(false)
  const e = ESTADOS[f.estado]
  const mensajes = f.historia.length
  return (
    <div className="ff-det">
      <p><b>{e.que}</b> {f.ultima}{f.estado === 'promesa' ? ` Si no paga el ${fecha(dia(f.promesa))}, el reclamo sigue solo.` : ''}</p>

      {f.estado === 'pendiente' && (
        <div className="det-acc">
          <p className="chico">Si no querés esperar, generá el reclamo ahora y el primer email sale hoy.</p>
          <button type="button" className="boton lima" onClick={() => generarReclamo(f)}>Generar reclamo</button>
        </div>
      )}

      {f.estado === 'informado' && (
        <div className="det-acc">
          <p className="pausa">Reclamo en pausa · se reanuda en {f.pausaHoras} h si no confirmás</p>
          <Comprobante c={f.comprobante} />
          <div className="tc-acc">
            <button type="button" className="boton lima" onClick={() => confirmar(f)}>
              {f.comprobante && !f.comprobante.ok ? 'Confirmar pago parcial' : 'Confirmar pago'}
            </button>
            <button type="button" className="boton linea-n" onClick={() => rechazar(f)}>No lo veo en mi cuenta</button>
          </div>
        </div>
      )}

      {mensajes > 0 && (
        <button type="button" className="ver-hist" aria-expanded={verHist} onClick={() => setVerHist(!verHist)}>
          {verHist ? 'Ocultar mensajes' : `Ver mensajes (${mensajes})`}
        </button>
      )}
      {verHist && (
        <ol className="hist">
          {f.historia.map(([d, t], i) => (
            <li key={i}><span className="mono">{fecha(dia(d))}</span> {t}</li>
          ))}
        </ol>
      )}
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
      <ul>
        {c.checks.map(([q, rr, ok]) => (
          <li key={q} className={ok ? 'si' : 'no'}>
            <span aria-hidden="true">{ok ? '✓' : '!'}</span>
            <span><b>{q}:</b> {rr}</span>
          </li>
        ))}
      </ul>
      <p className="veredicto">{c.veredicto}</p>
    </div>
  )
}

// Ajuste: cuántos días después del vencimiento empezamos a reclamar. En la cuenta de ejemplo solo cambia esta página.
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

/* ---------------- SHA-256 (para no escribir la contraseña de ejemplo en el código) ---------------- */

function sha256(texto) {
  const utf8 = unescape(encodeURIComponent(texto))
  const bytes = Uint8Array.from(utf8, (ch) => ch.charCodeAt(0))
  const K = []
  const H = []
  const primo = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true }
  for (let n = 2, i = 0; i < 64; n++) {
    if (!primo(n)) continue
    if (i < 8) H[i] = (Math.pow(n, 1 / 2) * 2 ** 32) | 0
    K[i] = (Math.pow(n, 1 / 3) * 2 ** 32) | 0
    i++
  }
  const largo = bytes.length
  const total = Math.ceil((largo + 9) / 64) * 64
  const m = new Uint8Array(total)
  m.set(bytes)
  m[largo] = 0x80
  const bits = largo * 8
  m[total - 4] = (bits >>> 24) & 255; m[total - 3] = (bits >>> 16) & 255; m[total - 2] = (bits >>> 8) & 255; m[total - 1] = bits & 255
  const rot = (x, n) => (x >>> n) | (x << (32 - n))
  const w = new Array(64)
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3]
    for (let i = 16; i < 64; i++) {
      const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('')
}
