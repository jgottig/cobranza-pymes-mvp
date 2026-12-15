import React, { useEffect, useState } from 'react'
import { COMISION, DIAS_AVISO_BAJA, DIAS_INICIO, OPCIONES_INICIO, PCT, VENTANA_DIAS, opcionInicio, pesos, textoInicio } from './data.js'
import { CargaFacturas } from './Carga.jsx'

// Alta sin hablar con nadie: datos, condiciones y Excel.
// MODO DEMO: no hay backend. Nada de lo que se escribe se guarda ni se envía.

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

function AvisoDemo() {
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
  const [datos, setDatos] = useState({ empresa: '', cuit: '', contacto: '', email: '', diasInicio: DIAS_INICIO })
  const [acepto, setAcepto] = useState(false)

  useEffect(() => { window.scrollTo(0, 0) }, [paso])

  return (
    <section className="sec alta" id="empezar">
      <div className="ancho angosto">
        <h1 className="titulo">Empezá ahora</h1>
        <p className="sub">Sin llamadas: cargás tus datos, aceptás las condiciones y subís tu Excel.</p>
        <AvisoDemo />
        <Progreso paso={paso} />
        {paso === 0 && <PasoDatos datos={datos} setDatos={setDatos} seguir={() => setPaso(1)} />}
        {paso === 1 && (
          <PasoCondiciones datos={datos} acepto={acepto} setAcepto={setAcepto}
            volver={() => setPaso(0)} seguir={() => setPaso(2)} />
        )}
        {paso >= 2 && <PasoFacturas datos={datos} listo={paso === 3} terminar={() => setPaso(3)} />}
      </div>
    </section>
  )
}

/* ---------------- 1. Datos ---------------- */

function PasoDatos({ datos, setDatos, seguir }) {
  const [intentado, setIntentado] = useState(false)
  const set = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }))
  const errores = {
    empresa: !datos.empresa.trim() && 'Escribí la razón social.',
    cuit: !cuitValido(datos.cuit) && 'Revisá el CUIT: son 11 números.',
    contacto: !datos.contacto.trim() && 'Escribí tu nombre.',
    email: !emailValido(datos.email) && 'Revisá el email.',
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
        <p>Hacemos el seguimiento de las facturas que nos pasás: emails, WhatsApp y una llamada, en nombre de tu empresa y con tono cordial. Nos podés pasar facturas vencidas y también facturas que todavía no vencieron: empezamos a reclamar cada una {inicio}, y ese plazo lo podés cambiar desde tu tablero. Si tu cliente discute una factura, lo atiende una persona. No somos una agencia de cobranza de deudores en mora ni hacemos gestión judicial: trabajamos en las primeras semanas después del vencimiento. Si una factura no se cobra, decidís vos el próximo paso.</p>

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
          Una vez por mes nos mandás tu lista de facturas pendientes actualizada (también podés sumar facturas nuevas,
          vencidas o por vencer). Con el control del punto 6 vemos qué facturas se cobraron. Te mandamos una factura por el
          {' '}{pct} de esas facturas, con el detalle de cada una, y la pagás por transferencia dentro de los 10 días.
        </p>

        <h4>6. Control (auditoría)</h4>
        <p>
          Todos los meses comparamos la lista de facturas que nos mandás con la del mes anterior. Si una factura que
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
          {' '}Entiendo que <b>las facturas que dejen de figurar en mi lista mensual se consideran pagadas</b>, salvo que avise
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

function PasoFacturas({ datos, listo, terminar }) {
  const pct = PCT
  const inicio = textoInicio(datos.diasInicio ?? DIAS_INICIO)
  return (
    <>
      <h2 className="sub-alta">Subí tus facturas, vencidas o por vencer</h2>
      <p className="chico">
        Podés subir facturas vencidas y también las que vencen en las próximas semanas: si tenemos la fecha de vencimiento,
        empezamos a reclamar cada una {inicio}. Excel o CSV. En modo demo se lee solo en tu navegador.
      </p>
      <CargaFacturas idPaso="alta-entendimos" primerPaso={1} despues={({ validas, total, clientes, vencidas, porVencer, sinFecha }) => (
        <div className="paso-demo listo" id="alta-listo">
          <h3><span className="paso-n">✓</span> Así arrancaría tu cuenta</h3>
          <ul className="linea-tiempo">
            <li><b>Vencidas</b> {vencidas.length} {vencidas.length === 1 ? 'factura arranca' : 'facturas arrancan'} ya vencida{vencidas.length === 1 ? '' : 's'}: el primer email sale cuando cada una cumple el plazo que elegiste ({inicio}). Si ya lo cumplió, sale al empezar.</li>
            <li><b>Por vencer</b> {porVencer.length} {porVencer.length === 1 ? 'factura todavía no venció' : 'facturas todavía no vencieron'}: empezamos a reclamar cada una {inicio}.</li>
            <li><b>Día 1</b> Primer email al cliente, con copia a {datos.email || 'tu email'}.</li>
            <li><b>Todos los días</b> Te mandamos un resumen: quién abrió, quién respondió, quién pagó.</li>
            <li><b>Día 7</b> WhatsApp a quienes todavía no pagaron.</li>
            <li><b>Día 20</b> Llamada a quienes siguen sin pagar.</li>
            <li><b>Cada mes</b> Comparamos tu lista de facturas y te facturamos el {pct} de lo cobrado.</li>
          </ul>
          {sinFecha > 0 && <p className="error">{sinFecha} {sinFecha === 1 ? 'factura no tiene' : 'facturas no tienen'} una fecha de vencimiento que entendamos (dd/mm/aaaa). Revisala{sinFecha === 1 ? '' : 's'} para que podamos reclamarla{sinFecha === 1 ? '' : 's'}.</p>}
          <div className="resumen resumen4">
            <div><b>{vencidas.length}</b><span>vencidas</span></div>
            <div><b>{porVencer.length}</b><span>por vencer</span></div>
            <div><b>{pesos(total)}</b><span>a cobrar ({validas.length} facturas, {clientes} {clientes === 1 ? 'cliente' : 'clientes'})</span></div>
            <div><b>{pesos(total * COMISION)}</b><span>nos pagarías si se cobra todo ({pct})</span></div>
          </div>
          {!listo ? (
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
