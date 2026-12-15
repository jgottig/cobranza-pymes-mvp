import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { COMISION, DIAS_INICIO, OPCIONES_INICIO, PCT, hoy0, opcionInicio, pesos, textoInicio } from './data.js'
import { ESTADOS } from './panelDatos.js'
import { CargaFacturas } from './Carga.jsx'
import { CLAVE_AVISO_LINK, CLAVE_CARGA_PENDIENTE, datosPanel, emailSesion, entrar, llamar, subirFacturas } from './supabase.js'

// Panel con datos reales (Supabase). Solo aparece con cuentas reales prendidas (ver supabase.js).
// Lee con las reglas de acceso de la base (cada empresa ve lo suyo) y cambia todo con funciones
// de la base: confirmar_pago, rechazar_pago, cambiar_dias_inicio y cargar_facturas.

// Estados de la base → cómo se muestran. Los que ya existen en la demo usan el mismo texto.
const ESTADOS_REALES = {
  por_vencer: { nombre: 'Por vencer', clase: 'e-pend', que: 'Todavía no venció. Empezamos a reclamarla en la fecha que elegiste.' },
  pendiente: ESTADOS.pendiente,
  reclamada: ESTADOS.reclamada,
  promesa: ESTADOS.promesa,
  pago_informado: ESTADOS.informado,
  pago_parcial: { nombre: 'Pago parcial', clase: 'e-info', que: 'Entró una parte. Seguimos reclamando el saldo.' },
  pagada: ESTADOS.pagada,
  disputa: ESTADOS.disputa,
  sin_respuesta: ESTADOS.sinrespuesta,
  contacto_erroneo: { nombre: 'Contacto erróneo', clase: 'e-disp', que: 'El email o el teléfono no son de tu cliente. Revisalos en tu lista.' },
  devuelta: { nombre: 'Devuelta', clase: 'e-sinr', que: 'Terminamos los pasos sin cobrarla. Decidís vos el próximo paso.' },
  no_figura: { nombre: 'Salió de tu lista', clase: 'e-sinr', que: 'No figura en tu última lista: la tomamos como pagada, salvo que nos avises que salió por otro motivo.' },
  anulada: { nombre: 'Anulada', clase: 'e-sinr', que: 'La anulaste: no la reclamamos y no te cobramos nada por ella.' },
  cerrada_sin_cobro: { nombre: 'Cerrada sin cobro', clase: 'e-sinr', que: 'Dejamos de reclamarla sin cobro.' },
}
const ABIERTAS = ['por_vencer', 'pendiente', 'reclamada', 'promesa', 'pago_informado', 'pago_parcial', 'disputa', 'sin_respuesta', 'contacto_erroneo']

const ZONA = 'America/Argentina/Buenos_Aires'
const fechaHora = (ts) => new Date(ts).toLocaleString('es-AR', { timeZone: ZONA, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const fechaDia = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '')
const diasHasta = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return Math.round((new Date(a, m - 1, d) - hoy0()) / 86400000)
}
const cuandoVence = (iso) => {
  const n = diasHasta(iso)
  if (n === 0) return 'vence hoy'
  return n > 0 ? `vence en ${n} ${n === 1 ? 'día' : 'días'}` : `vencida hace ${-n} ${n === -1 ? 'día' : 'días'}`
}

const CANAL = {
  email: 'Email', whatsapp: 'WhatsApp', sms: 'SMS', llamada: 'Llamada', llamada_ia: 'Llamada',
  control_pago: 'Control de pago', aviso_cliente: 'Aviso a vos', confirmacion_cliente: 'Confirmación', sistema: 'Sistema',
}
function textoContacto(c) {
  const corto = (t) => { const x = String(t || '').trim(); return x.length > 140 ? x.slice(0, 140) + '…' : x }
  if (c.canal === 'confirmacion_cliente') return Number(c.monto_recuperado) > 0 ? `Confirmaste un pago de ${pesos(Number(c.monto_recuperado))}` : corto(c.cuerpo) || 'Respondiste sobre el pago'
  if (c.direccion === 'entrante') return `Respondió por ${CANAL[c.canal] || c.canal}: "${corto(c.cuerpo || c.asunto)}"`
  if (c.direccion === 'saliente') {
    const entrega = { rebotado: ' (rebotó)', fallido: ' (no salió)', leido: ' (leído)', programado: ' (programado)' }[c.estado_entrega] || ''
    return `${CANAL[c.canal] || c.canal}${c.paso ? ' · ' + c.paso.replace('_', ' ') : ''}: ${corto(c.asunto || c.cuerpo)}${entrega}`
  }
  return corto(c.cuerpo || c.asunto) || CANAL[c.canal] || 'Registro'
}

/* ---------------- Ingreso ---------------- */

export function IngresoReal({ alEntrar }) {
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [avisoLink] = useState(() => { try { const a = sessionStorage.getItem(CLAVE_AVISO_LINK); sessionStorage.removeItem(CLAVE_AVISO_LINK); return a } catch { return null } })

  const enviar = async (e) => {
    e.preventDefault()
    setError(''); setEntrando(true)
    try {
      await entrar(email, clave)
      alEntrar()
    } catch (err) {
      const m = String(err.message || '')
      setError(/invalid login|invalid_credentials/i.test(m) ? 'El email o la contraseña no coinciden.'
        : /not confirmed/i.test(m) ? 'Todavía no confirmaste tu email. Buscá el link que te mandamos.'
        : m || 'No pudimos entrar. Probá de nuevo.')
    } finally {
      setEntrando(false)
    }
  }

  return (
    <form className="paso-demo form-alta" onSubmit={enviar} noValidate>
      <h3>Entrar a tu cuenta</h3>
      {avisoLink && <p className="error" role="alert">El link del email ya no sirve ({avisoLink}). Entrá con tu email y contraseña.</p>}
      <label className="campo" htmlFor="r-email">
        <span>Email</span>
        <input id="r-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="campo" htmlFor="r-clave">
        <span>Contraseña</span>
        <input id="r-clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="acciones">
        <button type="submit" className="boton negro-b" disabled={entrando || !email || !clave}>{entrando ? 'Entrando…' : 'Entrar'}</button>
      </div>
    </form>
  )
}

/* ---------------- Tablero ---------------- */

export default function TableroReal({ salir }) {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [filtro, setFiltro] = useState('todas')
  const [abierta, setAbierta] = useState(null)
  const [ocupado, setOcupado] = useState(null)

  const cargar = useCallback(async () => {
    try {
      setError('')
      setD(await datosPanel())
    } catch (e) {
      if (e.estado === 401) { salir(); return }
      setError(e.message)
    }
  }, [salir])

  useEffect(() => { cargar() }, [cargar])

  // Si el alta dejó facturas guardadas en este navegador (faltaba confirmar el email), las subimos al entrar.
  useEffect(() => {
    if (!d || !d.empresa) return
    let pendiente = null
    try { pendiente = JSON.parse(localStorage.getItem(CLAVE_CARGA_PENDIENTE) || 'null') } catch { /* nada */ }
    if (!pendiente || !pendiente.facturas?.length) return
    localStorage.removeItem(CLAVE_CARGA_PENDIENTE)
    subirFacturas(d.empresa.id, pendiente.facturas, { archivo: pendiente.archivo })
      .then((r) => { setAviso(`Subimos las ${r.nuevas + r.actualizadas} facturas de tu alta${r.con_error ? ` (${r.con_error} con datos incompletos)` : ''}.`); cargar() })
      .catch((e) => setError('No pudimos subir las facturas de tu alta: ' + e.message + ' Subilas de nuevo abajo.'))
  }, [d, cargar])

  const hacer = async (clave, fn, ok) => {
    setOcupado(clave); setError(''); setAviso('')
    try { const r = await fn(); if (ok) setAviso(typeof ok === 'function' ? ok(r) : ok); await cargar() } catch (e) { setError(e.message) } finally { setOcupado(null) }
  }

  const facturas = d?.facturas || []
  const porFactura = useMemo(() => {
    const m = {}
    for (const c of d?.contactos || []) (m[c.factura_id] ||= []).push(c)
    return m
  }, [d])

  const resumen = useMemo(() => {
    const abiertas = facturas.filter((f) => ABIERTAS.includes(f.estado))
    const cobrado = facturas.reduce((s, f) => s + Number(f.recuperado || 0), 0)
    const reclamadas = facturas.filter((f) => f.primer_contacto_en)
    const pagadas = reclamadas.filter((f) => f.estado === 'pagada')
    return {
      aCobrar: abiertas.reduce((s, f) => s + Number(f.saldo || 0), 0),
      abiertas: abiertas.length,
      cobrado,
      comision: Math.round(cobrado * COMISION),
      tasa: reclamadas.length ? Math.round((pagadas.length / reclamadas.length) * 100) : null,
    }
  }, [facturas])

  if (!d) {
    return error ? <div className="ingreso"><p className="error" role="alert">{error}</p><button className="boton negro-b" onClick={cargar}>Probar de nuevo</button></div>
      : <p className="chico" role="status">Cargando tu panel…</p>
  }
  if (!d.empresa) {
    return (
      <div className="ingreso">
        <p className="error">Tu usuario no tiene una empresa asociada. Escribinos y lo revisamos.</p>
        <button className="boton negro-b" onClick={salir}>Salir</button>
      </div>
    )
  }

  const cuenta = (e) => facturas.filter((f) => f.estado === e).length
  const informadas = facturas.filter((f) => f.estado === 'pago_informado')
  const lista = facturas.filter((f) => filtro === 'todas' || f.estado === filtro)
  const estadosConFacturas = Object.keys(ESTADOS_REALES).filter((k) => cuenta(k) > 0)

  return (
    <div className="tablero">
      <div className="tab-cab">
        <div>
          <p className="kicker">Panel · {emailSesion()}</p>
          <h1 className="tab-nombre">{d.empresa.razon_social}</h1>
          <p className="chico">CUIT {d.empresa.cuit} · notificaciones a {d.empresa.email_notificaciones}</p>
        </div>
        <div className="tab-acc">
          <button type="button" className="boton linea-n" onClick={cargar}>Actualizar</button>
          <button type="button" className="boton negro-b" onClick={salir}>Salir</button>
        </div>
      </div>
      {aviso && <p className="chico ok-ajuste" role="status">{aviso}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <dl className="kpis">
        <div><dt>Por cobrar</dt><dd className="mono">{pesos(resumen.aCobrar)}</dd><span>{resumen.abiertas} facturas abiertas</span></div>
        <div><dt>Cobrado</dt><dd className="mono">{pesos(resumen.cobrado)}</dd><span>confirmado por vos</span></div>
        <div><dt>Comisión {PCT}</dt><dd className="mono">{pesos(resumen.comision)}</dd><span>solo sobre lo cobrado</span></div>
        <div><dt>Tasa de cobro</dt><dd className="mono">{resumen.tasa == null ? '–' : resumen.tasa + '%'}</dd><span>de las facturas reclamadas</span></div>
      </dl>

      <AjusteReal empresa={d.empresa} ocupado={ocupado === 'dias'}
        cambiar={(n) => hacer('dias', () => llamar('cambiar_dias_inicio', { p_empresa: d.empresa.id, p_dias: n }), `Listo: empezamos a reclamar ${textoInicio(n)}. Cambia la fecha de las facturas que todavía no empezamos.`)} />

      <div className="confirmar" id="para-confirmar">
        <h3>Para confirmar {informadas.length ? <span className="cuenta">{informadas.length}</span> : null}</h3>
        <p className="chico">
          Cuando un cliente dice "ya pagué", pausamos el reclamo hasta 72 horas. Marcá "Pagada" solo cuando veas la plata en tu cuenta.
        </p>
        {informadas.length === 0 && <p className="vacio">No hay pagos para confirmar.</p>}
        {informadas.map((f) => (
          <ConfirmarPago key={f.id} f={f} ocupado={ocupado === f.id}
            confirmar={(monto) => hacer(f.id, () => llamar('confirmar_pago', { p_factura: f.id, p_monto: monto }), monto ? `Confirmaste ${pesos(monto)}. Seguimos con el saldo.` : 'Confirmaste el pago.')}
            rechazar={() => hacer(f.id, () => llamar('rechazar_pago', { p_factura: f.id }), 'Listo: el reclamo sigue.')} />
        ))}
      </div>

      <h3 className="sub-alta">Tus facturas</h3>
      {facturas.length > 0 && (
        <div className="filtros" role="group" aria-label="Filtrar por estado">
          <button type="button" className={filtro === 'todas' ? 'activo' : ''} aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>
            Todas <span>{facturas.length}</span>
          </button>
          {estadosConFacturas.map((k) => (
            <button type="button" key={k} className={filtro === k ? 'activo' : ''} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>
              {ESTADOS_REALES[k].nombre} <span>{cuenta(k)}</span>
            </button>
          ))}
        </div>
      )}

      {facturas.length === 0 && <p className="vacio">Todavía no subiste facturas. Subí tu lista abajo.</p>}
      {facturas.length > 0 && lista.length === 0 && <p className="vacio">No hay facturas en este estado.</p>}
      <ul className="facturas">
        {lista.map((f) => {
          const hist = porFactura[f.id] || []
          const ultima = hist[hist.length - 1]
          return (
            <li key={f.id} className="fila-fac">
              <button type="button" className="ff-cab" aria-expanded={abierta === f.id} onClick={() => setAbierta(abierta === f.id ? null : f.id)}>
                <span className="ff-quien">
                  <b>{f.deudores?.nombre}</b>
                  <span className="chico">{f.numero} · {cuandoVence(f.vencimiento)}</span>
                </span>
                <span className="ff-der">
                  <b className="mono">{pesos(Number(f.saldo))}</b>
                  <EstadoReal f={f} />
                </span>
                <span className="ff-ultima">{ultima ? textoContacto(ultima) : f.primer_contacto_en ? '' : `Empezamos el ${fechaDia(f.inicio_reclamo)}.`}</span>
              </button>
              {abierta === f.id && <DetalleReal f={f} hist={hist} />}
            </li>
          )
        })}
      </ul>

      <SubirLista ocupado={ocupado === 'carga'}
        subir={(facturasNuevas, archivo, listaCompleta) => hacer('carga',
          () => subirFacturas(d.empresa.id, facturasNuevas, { archivo, listaCompleta }),
          (r) => `Subiste la lista: ${r.nuevas} nuevas, ${r.actualizadas} que ya teníamos${r.no_figuran ? `, ${r.no_figuran} que ya no figuran` : ''}${r.con_error ? ` y ${r.con_error} con datos incompletos` : ''}.`)} />
    </div>
  )
}

function EstadoReal({ f }) {
  const e = ESTADOS_REALES[f.estado] || { nombre: f.estado, clase: 'e-sinr' }
  let extra = ''
  if (f.estado === 'promesa' && f.promesa_fecha) extra = ` · ${fechaDia(f.promesa_fecha)}`
  if (f.estado === 'pago_informado') extra = ' · falta confirmar'
  return <span className={`estado ${e.clase}`}>{e.nombre}{extra}</span>
}

function DetalleReal({ f, hist }) {
  const e = ESTADOS_REALES[f.estado] || { nombre: f.estado, que: '' }
  return (
    <div className="ff-det">
      <p className="chico"><b>{e.nombre}:</b> {e.que}{f.estado === 'disputa' && f.motivo_disputa ? ` Motivo: ${f.motivo_disputa}` : ''}</p>
      <p className="chico">
        Monto {pesos(Number(f.monto))}{Number(f.recuperado) > 0 ? ` · cobrado ${pesos(Number(f.recuperado))}` : ''} · vence el {fechaDia(f.vencimiento)} · empezamos a reclamar el {fechaDia(f.inicio_reclamo)}
        {f.deudores?.email ? ` · ${f.deudores.email}` : ''}{f.deudores?.telefono ? ` · ${f.deudores.telefono}` : ''}
      </p>
      {hist.length ? (
        <ol className="hist">
          {hist.map((c) => (
            <li key={c.id}><span className="mono">{fechaHora(c.ocurrido_en)}</span> {textoContacto(c)}</li>
          ))}
        </ol>
      ) : (
        <p className="chico">Todavía no hay mensajes.{f.proximo_paso_en ? ` El primero está previsto para el ${fechaHora(f.proximo_paso_en)}.` : ''}</p>
      )}
    </div>
  )
}

function ConfirmarPago({ f, ocupado, confirmar, rechazar }) {
  const [parcial, setParcial] = useState(false)
  const [monto, setMonto] = useState('')
  const saldo = Number(f.saldo)
  const valor = Number(String(monto).replace(/\./g, '').replace(',', '.'))
  const pausa = f.pausa_hasta ? Math.max(0, Math.round((new Date(f.pausa_hasta) - Date.now()) / 3600000)) : null
  return (
    <article className="tarjeta-conf">
      <div className="tc-cab">
        <div>
          <b>{f.deudores?.nombre}</b>
          <span className="chico"> · {f.numero}</span>
        </div>
        <b className="mono">{pesos(saldo)}</b>
      </div>
      {pausa != null && <p className="pausa">Reclamo en pausa · se reanuda en {pausa} h si no confirmás</p>}
      {parcial && (
        <label className="campo" htmlFor={'m-' + f.id}>
          <span>¿Cuánto entró en tu cuenta?</span>
          <input id={'m-' + f.id} inputMode="decimal" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="400.000" />
        </label>
      )}
      <div className="tc-acc">
        {!parcial ? (
          <>
            <button type="button" className="boton lima" disabled={ocupado} onClick={() => confirmar(null)}>Confirmar pago</button>
            <button type="button" className="boton linea-n" disabled={ocupado} onClick={() => setParcial(true)}>Entró otro monto</button>
            <button type="button" className="boton linea-n" disabled={ocupado} onClick={rechazar}>No lo veo en mi cuenta</button>
          </>
        ) : (
          <>
            <button type="button" className="boton lima" disabled={ocupado || !(valor > 0 && valor <= saldo)} onClick={() => confirmar(valor)}>Confirmar {valor > 0 ? pesos(valor) : 'monto'}</button>
            <button type="button" className="boton linea-n" disabled={ocupado} onClick={() => setParcial(false)}>Volver</button>
          </>
        )}
      </div>
    </article>
  )
}

function AjusteReal({ empresa, ocupado, cambiar }) {
  return (
    <div className="ajuste" id="ajuste-inicio">
      <label htmlFor="p-inicio">
        <b>Cuándo empezamos a reclamar, desde el vencimiento</b>
        <span className="chico">Vale para cada factura que todavía no empezamos.</span>
      </label>
      <select id="p-inicio" value={empresa.dias_inicio} disabled={ocupado} onChange={(e) => cambiar(Number(e.target.value))}>
        {[...new Set([...OPCIONES_INICIO, empresa.dias_inicio])].sort((a, b) => a - b).map((n) => (
          <option key={n} value={n}>{opcionInicio(n)}{n === DIAS_INICIO ? ' (recomendado)' : ''}</option>
        ))}
      </select>
    </div>
  )
}

function SubirLista({ ocupado, subir }) {
  const [completa, setCompleta] = useState(false)
  return (
    <div className="paso-demo" id="subir-lista">
      <h3>Subí tu lista de facturas</h3>
      <p className="chico">Subí tu lista de facturas abiertas, vencidas o por vencer: te recomendamos una vez por semana, pero podés subirla todas las veces que necesites. Las que ya teníamos no se duplican.</p>
      <CargaFacturas idPaso="lista-entendimos" despues={({ validas, archivo }) => (
        <div className="paso-demo">
          <label className="acepto">
            <input type="checkbox" checked={completa} onChange={(e) => setCompleta(e.target.checked)} />
            <span>Es mi lista completa de facturas pendientes. Las que reclamábamos y ya no figuran se toman como pagadas, salvo que te avisemos y nos digas que salieron por otro motivo.</span>
          </label>
          <div className="acciones">
            <button type="button" className="boton lima" disabled={ocupado} onClick={() => subir(validas, archivo, completa)}>
              {ocupado ? 'Subiendo…' : `Subir ${validas.length} ${validas.length === 1 ? 'factura' : 'facturas'}`}
            </button>
          </div>
        </div>
      )} />
    </div>
  )
}
