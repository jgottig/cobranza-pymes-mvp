import React, { useEffect, useState } from 'react'
import { COMISION, DIAS_AVISO_BAJA, DIAS_INICIO, OPCIONES_INICIO, PCT, VENTANA_DIAS, opcionInicio, pesos, textoInicio } from './data.js'
import { CargaFacturas } from './Carga.jsx'
import { CLAVE_CARGA_PENDIENTE, TERMINOS_VERSION, cuentasReales, leer, registrar, subirFacturas } from './supabase.js'

// Alta sin hablar con nadie: datos, condiciones y Excel.
// MODO DEMO (lo que ve el público): no se guarda ni se envía nada.
// CUENTAS REALES (con ?real=1, ver supabase.js): crea el usuario, la empresa y la aceptación de los
// Términos en Supabase y sube las facturas.

const PASOS = ['Tus datos', 'Condiciones', 'Tus facturas', 'Listo']
const EJEMPLO_MONTO = 1000000

// CUIT: 11 dígitos con dígito verificador
export function cuitValido(v) {
  const d = String(v || '').replace(/\D/g, '')
  if (d.length !== 11) return false
  const pesosCuit = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]
  const suma = pesosCuit.reduce((s, p, i) => s + p * Number(d[i]), 0)
  let ver = 11 - (suma % 11)
  if (ver === 11) ver = 0
  if (ver === 10) ver = 9
  return ver === Number(d[10])
}

const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim())

// Texto exacto que queda guardado como aceptado (mismo contenido que la casilla de las condiciones)
export const textoAceptacion = (empresa) =>
  `Leí y acepto estas condiciones y los Términos y Condiciones completos (versión ${TERMINOS_VERSION}). ` +
  `Entiendo que ${empresa} tiene que pagar el ${PCT} (+ IVA si corresponde) solo sobre lo que se recupere: ` +
  `cada factura que se pague dentro de los ${VENTANA_DIAS} días desde el primer mensaje. ` +
  `Ejemplo: por una factura de ${pesos(EJEMPLO_MONTO)}, pagamos ${pesos(EJEMPLO_MONTO * COMISION)}. ` +
  `Entiendo que las facturas que dejen de figurar en la última lista que subo se consideran pagadas, salvo que avise ` +
  `dentro de los ${DIAS_AVISO_BAJA} días hábiles que salieron por otro motivo. ` +
  `Y autorizo al servicio a contactar a nuestros clientes en nombre de ${empresa}, desde los emails, WhatsApp y teléfonos del servicio.`

function AvisoDemo({ real }) {
  if (real) {
    return (
      <p className="aviso-demo" role="note">
        <b>Cuenta real (prueba piloto).</b> Al terminar creamos tu cuenta y guardamos tus datos y facturas. Todavía no enviamos mensajes a tus clientes.
      </p>
    )
  }
  return (
    <p className="aviso-demo" role="note">
      <b>Modo demo.</b> Todavía no creamos cuentas: lo que escribas queda solo en esta página y no se guarda ni se envía.
    </p>
  )
}

function Progreso({ paso }) {
  return (
    <ol className="progreso" aria-label="Pasos del alta">
      {PASOS.map((p, i) => (
        <li key={p} className={i < paso ? 'hecho' : i === paso ? 'actual' : ''} aria-current={i === paso ? 'step' : undefined}>
          <span>{i + 1}</span> {p}
        </li>
      ))}
    </ol>
  )
}

export default function Alta() {
  const [paso, setPaso] = useState(0)
  const [real] = useState(() => cuentasReales())
  const [datos, setDatos] = useState({ empresa: '', cuit: '', contacto: '', email: '', clave: '', diasInicio: DIAS_INICIO })
  const [acepto, setAceptoSolo] = useState(false)
  const [aceptadoEn, setAceptadoEn] = useState(null)
  const setAcepto = (v) => { setAceptoSolo(v); setAceptadoEn(v ? new Date().toISOString() : null) }

  useEffect(() => { window.scrollTo(0, 0) }, [paso])

  return (
    <section className="sec alta" id="empezar">
      <div className="ancho angosto">
        <h1 className="titulo">Empezá ahora</h1>
        <p className="sub">Sin llamadas: cargás tus datos, aceptás las condiciones y subís tu Excel.</p>
        <AvisoDemo real={real} />
        <Progreso paso={paso} />
        {paso === 0 && <PasoDatos datos={datos} setDatos={setDatos} real={real} seguir={() => setPaso(1)} />}
        {paso === 1 && (
          <PasoCondiciones datos={datos} acepto={acepto} setAcepto={setAcepto}
            volver={() => setPaso(0)} seguir={() => setPaso(2)} />
        )}
        {paso >= 2 && <PasoFacturas datos={datos} real={real} aceptadoEn={aceptadoEn} listo={paso === 3} terminar={() => setPaso(3)} />}
      </div>
    </section>
  )
}

/* ---------------- 1. Datos ---------------- */

function PasoDatos({ datos, setDatos, real, seguir }) {
  const [intentado, setIntentado] = useState(false)
  const set = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }))
  const errores = {
    empresa: !datos.empresa.trim() && 'Escribí la razón social.',
    cuit: !cuitValido(datos.cuit) && 'Revisá el CUIT: son 11 números.',
    contacto: !datos.contacto.trim() && 'Escribí tu nombre.',
    email: !emailValido(datos.email) && 'Revisá el email.',
    clave: real && datos.clave.length < 8 && 'Usá al menos 8 caracteres.',
  }
  const ok = !Object.values(errores).some(Boolean)
  const campo = (k, label, props = {}) => (
    <label className="campo" htmlFor={'a-' + k}>
      <span>{label}</span>
      <input id={'a-' + k} value={datos[k]} onChange={set(k)} aria-invalid={intentado && !!errores[k]} {...props} />
      {intentado && errores[k] && <small className="error">{errores[k]}</small>}
    </label>
  )
  return (
    <form className="paso-demo form-alta" noValidate onSubmit={(e) => { e.preventDefault(); setIntentado(true); if (ok) seguir() }}>
      <h3><span className="paso-n">1</span> Tus datos</h3>
      {campo('empresa', 'Razón social de tu empresa', { autoComplete: 'organization' })}
      {campo('cuit', 'CUIT de tu empresa', { inputMode: 'numeric', placeholder: '30-12345678-9' })}
      {campo('contacto', 'Tu nombre', { autoComplete: 'name' })}
      {campo('email', 'Tu email de trabajo y para notificaciones de pago', { type: 'email', autoComplete: 'email' })}
      {real && campo('clave', 'Elegí una contraseña para entrar a tu panel', { type: 'password', autoComplete: 'new-password', minLength: 8 })}
      <p className="chico">A este email te mandamos las notificaciones de pago (cuando un cliente avisa que pagó, para que lo confirmes, y nuestras facturas) y el resumen diario. También te copiamos en el primer y en el último email a cada cliente.</p>
      <label className="campo" htmlFor="a-inicio">
        <span>¿Cuándo empezamos a reclamar cada factura, contando desde su vencimiento?</span>
        <select id="a-inicio" value={datos.diasInicio} onChange={(e) => setDatos((d) => ({ ...d, diasInicio: Number(e.target.value) }))}>
          {OPCIONES_INICIO.map((n) => <option key={n} value={n}>{opcionInicio(n)}{n === DIAS_INICIO ? ' (recomendado)' : ''}</option>)}
        </select>
        <small>Te recomendamos {DIAS_INICIO} días: le da tiempo a tu cliente a acreditar una transferencia hecha el día del vencimiento. Lo podés cambiar después desde tu tablero.</small>
      </label>
      <div className="acciones">
        <button className="boton lima" type="submit">Seguir</button>
      </div>
    </form>
  )
}

/* ---------------- 2. Condiciones ---------------- */

function PasoCondiciones({ datos, acepto, setAcepto, volver, seguir }) {
  const ej = pesos(EJEMPLO_MONTO)
  const ejFee = pesos(EJEMPLO_MONTO * COMISION)
  const pct = PCT
  const empresa = datos.empresa.trim() || 'tu empresa'
  const inicio = textoInicio(datos.diasInicio ?? DIAS_INICIO)
  return (
    <div className="paso-demo">
      <h3><span className="paso-n">2</span> Condiciones</h3>
      <p className="borrador">Borrador – pendiente de revisión legal</p>

      <div className="caja-pago">
        <b>Lo más importante: pagás el {pct} solo sobre lo que recuperamos.</b>
        <p>
          Por cada factura que tu cliente pague dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje,
          {' '}{empresa} nos paga el {pct} de esa factura, más IVA si corresponde. Si no se recupera, no pagás nada.
        </p>
        <p className="ejemplo-pago">Ejemplo: tu cliente paga una factura de {ej} → nos pagás {ejFee}.</p>
        <p>
          <b>Cada mes comparamos tu lista de facturas con la anterior.</b> Si una factura que reclamábamos deja de figurar,
          dejamos de reclamarla y la consideramos pagada. Si salió de la lista por otro motivo (la anulaste o hiciste una
          nota de crédito), avisanos dentro de los {DIAS_AVISO_BAJA} días hábiles y no te cobramos nada por ella.
        </p>
        <p>
          <b>Y nos autorizás a contactar a tus clientes en nombre de {empresa}</b>, desde nuestros propios emails,
          WhatsApp y teléfonos.
        </p>
      </div>

      <div className="condiciones">
        <h4>1. Qué hacemos</h4>
        <p>Hacemos el seguimiento de las facturas que nos pasás: emails, WhatsApp y llamadas, en nombre de tu empresa y con tono cordial. Nos podés pasar facturas vencidas y también facturas que todavía no vencieron: empezamos a reclamar cada una {inicio}, y ese plazo lo podés cambiar desde tu tablero. Si tu cliente discute una factura, lo atiende una persona. No somos una agencia de cobranza de deudores en mora ni hacemos gestión judicial. Cada factura tiene un ciclo de {VENTANA_DIAS} días: del día 1 al 30, emails, WhatsApp los días 7 y 14 y una llamada el día 20; del día 31 al 60, un recordatorio por semana y una segunda llamada cerca del día 45. Si no se cobra, vuelve a tu empresa con el historial y decidís vos el próximo paso.</p>

        <h4>2. Nos autorizás a contactar a tus clientes en tu nombre</h4>
        <p>
          Nos autorizás a escribirles y llamar a tus clientes en nombre de {empresa} para gestionar el cobro de las facturas
          que nos pasás. Los contactamos desde nuestras propias direcciones de email y nuestros números de WhatsApp y
          teléfono, y en cada mensaje nombramos a {empresa}.
        </p>

        <h4>3. Nuestra comisión: la pagás vos</h4>
        <p>
          Nos pagás el {pct} de cada factura que se pague dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje
          sobre esa factura. Si no se paga en ese plazo, no nos debés nada por ella. Hoy no sumamos IVA; si eso cambia, te avisamos 30 días antes y se suma al {pct}. No hay abono mensual ni costo de alta.
        </p>

        <h4>4. La plata va directo a vos</h4>
        <p>Tu cliente te paga a vos, a tu cuenta, como siempre. Nunca recibimos ni manejamos esa plata. Por eso la comisión te la facturamos aparte.</p>

        <h4>5. Cómo y cuándo te facturamos</h4>
        <p>
          Subís tu lista de facturas abiertas cuando quieras (te recomendamos una vez por semana); las nuevas, vencidas o por vencer, entran solas al
          ciclo. Con el control del punto 6 vemos qué facturas se cobraron. Una vez por mes te mandamos una factura por el
          {' '}{pct} de esas facturas, con el detalle de cada una, y la pagás por transferencia dentro de los 10 días.
        </p>

        <h4>6. Control (auditoría)</h4>
        <p>
          Cada vez que subís tu lista de facturas, la comparamos con la anterior. Si una factura que
          estábamos reclamando ya no figura en la lista nueva, dejamos de reclamarla y la consideramos pagada: si eso pasa
          dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje, se aplica la comisión del {pct} sobre esa factura.
        </p>
        <p>
          Antes de facturarte te mandamos el detalle de esas facturas. Si alguna salió de la lista por otro motivo (por
          ejemplo, la anulaste o hiciste una nota de crédito), avisanos por email dentro de los {DIAS_AVISO_BAJA} días
          hábiles desde que recibís el detalle y no la facturamos. Si no nos avisás en ese plazo, la tomamos como pagada.
        </p>
        <p>
          También podemos pedirte el comprobante de pago o el estado de cuenta de las facturas que gestionamos. Si una
          factura se cobró dentro de los {VENTANA_DIAS} días y no figuraba como pagada, la comisión del {pct} se aplica igual.
        </p>

        <h4>7. Datos de tus clientes</h4>
        <p>
          Confirmás que tenés derecho a compartirnos los datos de contacto de tus clientes. Los usamos solo para gestionar
          el cobro de tus facturas, no los compartimos con nadie y los borramos cuando te das de baja.
        </p>

        <h4>8. Confidencialidad</h4>
        <p>Lo que nos pasás (facturas, montos, clientes) es confidencial. No lo usamos para nada más ni lo mostramos a terceros.</p>

        <h4>9. Cómo darte de baja</h4>
        <p>
          Te das de baja cuando quieras, sin costo y sin permanencia, avisándonos por email. Dejamos de mandar mensajes ese
          mismo día. La comisión del {pct} sigue valiendo para las facturas que se paguen dentro de los {VENTANA_DIAS} días
          desde mensajes que ya enviamos.
        </p>
      </div>

      <p className="link-tyc">
        Esto es un resumen. <a href="#terminos" target="_blank" rel="noopener">Leer TyC completos</a> (se abre en otra pestaña).
      </p>

      <label className="acepto">
        <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
        <span>
          Leí y acepto estas condiciones y los Términos y Condiciones completos. Entiendo que <b>{empresa} tiene que pagar el {pct} (+ IVA si corresponde) solo sobre lo que se recupere</b>:
          cada factura que se pague dentro de los {VENTANA_DIAS} días desde el primer mensaje. Ejemplo: por una factura de {ej}, pagamos {ejFee}.
          {' '}Entiendo que <b>las facturas que dejen de figurar en la última lista que subo se consideran pagadas</b>, salvo que avise
          dentro de los {DIAS_AVISO_BAJA} días hábiles que salieron por otro motivo.
          {' '}Y <b>autorizo al servicio a contactar a nuestros clientes en nombre de {empresa}</b>, desde los emails, WhatsApp y teléfonos del servicio.
        </span>
      </label>
      <div className="acciones">
        <button className="boton linea-n" onClick={volver}>Volver</button>
        <button className="boton lima" disabled={!acepto} onClick={seguir}>Acepto y empiezo</button>
      </div>
      {!acepto && <p className="chico">Para seguir, marcá la casilla.</p>}
    </div>
  )
}

/* ---------------- 3 y 4. Facturas y resumen ---------------- */

function PasoFacturas({ datos, real, aceptadoEn, listo, terminar }) {
  const pct = PCT
  const inicio = textoInicio(datos.diasInicio ?? DIAS_INICIO)
  return (
    <>
      <h2 className="sub-alta">Subí tus facturas, vencidas o por vencer</h2>
      <p className="chico">
        Podés subir facturas vencidas y también las que vencen en las próximas semanas: si tenemos la fecha de vencimiento,
        empezamos a reclamar cada una {inicio}. Excel o CSV.{real ? '' : ' En modo demo se lee solo en tu navegador.'}
      </p>
      <CargaFacturas idPaso="alta-entendimos" primerPaso={1} despues={({ validas, total, clientes, vencidas, porVencer, sinFecha, archivo }) => (
        <div className="paso-demo listo" id="alta-listo">
          <h3><span className="paso-n">✓</span> Así arrancaría tu cuenta</h3>
          <ul className="linea-tiempo">
            <li><b>Vencidas</b> {vencidas.length} {vencidas.length === 1 ? 'factura arranca' : 'facturas arrancan'} ya vencida{vencidas.length === 1 ? '' : 's'}: el primer email sale cuando cada una cumple el plazo que elegiste ({inicio}). Si ya lo cumplió, sale al empezar.</li>
            <li><b>Por vencer</b> {porVencer.length} {porVencer.length === 1 ? 'factura todavía no venció' : 'facturas todavía no vencieron'}: empezamos a reclamar cada una {inicio}.</li>
            <li><b>Día 1</b> Primer email al cliente, con copia a {datos.email || 'tu email'}.</li>
            <li><b>Todos los días</b> Te mandamos un resumen: quién abrió, quién respondió, quién pagó.</li>
            <li><b>Días 7 y 14</b> WhatsApp a quienes todavía no pagaron.</li>
            <li><b>Día 20</b> Llamada a quienes siguen sin pagar.</li>
            <li><b>Días 31 a 60</b> Un recordatorio por semana y una segunda llamada cerca del día 45.</li>
            <li><b>Cada lunes (sugerido)</b> Subís tu lista de facturas abiertas, o cuando lo necesites: las nuevas entran solas y las que ya no están se toman como pagadas.</li>
            <li><b>Cada mes</b> Te facturamos el {pct} de lo cobrado.</li>
          </ul>
          {sinFecha > 0 && <p className="error">{sinFecha} {sinFecha === 1 ? 'factura no tiene' : 'facturas no tienen'} una fecha de vencimiento que entendamos (dd/mm/aaaa). Revisala{sinFecha === 1 ? '' : 's'} para que podamos reclamarla{sinFecha === 1 ? '' : 's'}.</p>}
          <div className="resumen resumen4">
            <div><b>{vencidas.length}</b><span>vencidas</span></div>
            <div><b>{porVencer.length}</b><span>por vencer</span></div>
            <div><b>{pesos(total)}</b><span>a cobrar ({validas.length} facturas, {clientes} {clientes === 1 ? 'cliente' : 'clientes'})</span></div>
            <div><b>{pesos(total * COMISION)}</b><span>nos pagarías si se cobra todo ({pct})</span></div>
          </div>
          {real ? (
            <CrearCuenta datos={datos} aceptadoEn={aceptadoEn} facturas={validas} archivo={archivo} />
          ) : !listo ? (
            <div className="acciones">
              <button className="boton lima" onClick={terminar}>Empezar la gestión</button>
            </div>
          ) : (
            <div className="fin-alta" role="status">
              <b>Modo demo: no se envió nada.</b>
              <p>Cuando abramos las cuentas, este paso arranca los primeros emails. Si querés ser de las primeras pymes del piloto, agendá 15 minutos.</p>
              <a className="boton negro-b" href="#agenda">Agendá 15 minutos</a>
            </div>
          )}
        </div>
      )} />
    </>
  )
}

/* ---------------- Cuenta real: crear usuario, empresa y subir facturas ---------------- */

function mensajeAlta(e) {
  const m = String(e?.message || '')
  if (e?.estado === 429 || /rate limit/i.test(m)) return 'Hubo muchos intentos seguidos. Probá de nuevo en unos minutos.'
  if (/already registered|already exists/i.test(m)) return 'Ya hay una cuenta con ese email. Entrá desde el panel.'
  if (/password/i.test(m)) return 'La contraseña no sirve: usá al menos 8 caracteres, con letras y números.'
  if (/database error/i.test(m)) return 'No pudimos crear la cuenta. Revisá el CUIT: puede que esa empresa ya tenga una cuenta. Si sigue pasando, escribinos.'
  return m || 'No pudimos crear la cuenta. Probá de nuevo.'
}

function CrearCuenta({ datos, aceptadoEn, facturas, archivo }) {
  const [estado, setEstado] = useState({ fase: 'listo' })

  const crear = async () => {
    setEstado({ fase: 'creando' })
    const empresa = datos.empresa.trim()
    try {
      const { sesion, yaExistia } = await registrar({
        email: datos.email,
        clave: datos.clave,
        alta: {
          razon_social: empresa,
          cuit: datos.cuit.replace(/\D/g, ''),
          contacto_nombre: datos.contacto.trim(),
          email_notificaciones: datos.email.trim(),
          dias_inicio: Number(datos.diasInicio ?? DIAS_INICIO),
          terminos_version: TERMINOS_VERSION,
          aceptado_en_cliente: aceptadoEn || new Date().toISOString(),
          texto_aceptado: textoAceptacion(empresa),
        },
      })
      if (yaExistia) { setEstado({ fase: 'error', msj: 'Ya hay una cuenta con ese email. Entrá desde el panel.' }); return }
      if (!sesion) {
        // Falta confirmar el email: guardamos las facturas en este navegador y se suben al entrar al panel.
        localStorage.setItem(CLAVE_CARGA_PENDIENTE, JSON.stringify({ archivo, facturas }))
        setEstado({ fase: 'confirmar' })
        return
      }
      const [emp] = await leer('empresas?select=id&limit=1')
      const r = await subirFacturas(emp.id, facturas, { archivo })
      setEstado({ fase: 'hecho', r })
    } catch (e) {
      setEstado({ fase: 'error', msj: mensajeAlta(e) })
    }
  }

  if (estado.fase === 'confirmar') {
    return (
      <div className="fin-alta" role="status">
        <b>Te mandamos un email a {datos.email.trim()}.</b>
        <p>Tocá el link para confirmar tu cuenta. Después entrás a tu panel y ahí subimos tus {facturas.length} facturas.</p>
      </div>
    )
  }
  if (estado.fase === 'hecho') {
    const { nuevas, actualizadas, con_error: conError } = estado.r || {}
    return (
      <div className="fin-alta" role="status">
        <b>Listo: tu cuenta está creada.</b>
        <p>Guardamos {nuevas + actualizadas} {nuevas + actualizadas === 1 ? 'factura' : 'facturas'}{conError ? ` y ${conError} ${conError === 1 ? 'fila tiene' : 'filas tienen'} datos incompletos` : ''}. Todavía no enviamos mensajes a tus clientes.</p>
        <a className="boton lima" href="#panel">Ir a mi panel</a>
      </div>
    )
  }
  return (
    <div className="acciones">
      <button className="boton lima" onClick={crear} disabled={estado.fase === 'creando'}>
        {estado.fase === 'creando' ? 'Creando tu cuenta…' : 'Crear mi cuenta y subir las facturas'}
      </button>
      {estado.fase === 'error' && <p className="error" role="alert">{estado.msj}</p>}
    </div>
  )
}
