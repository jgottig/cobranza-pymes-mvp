import React, { useEffect, useState } from 'react'
import { COMISION, VENTANA_DIAS, pesos } from './data.js'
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
  const [datos, setDatos] = useState({ empresa: '', cuit: '', contacto: '', email: '' })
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
      {campo('email', 'Tu email de trabajo', { type: 'email', autoComplete: 'email' })}
      <p className="chico">Te copiamos en el primer y en el último email a cada cliente, y te mandamos el resumen diario a este email.</p>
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
  const pct = Math.round(COMISION * 100) + '%'
  const empresa = datos.empresa.trim() || 'tu empresa'
  return (
    <div className="paso-demo">
      <h3><span className="paso-n">2</span> Condiciones</h3>
      <p className="borrador">Borrador – pendiente de revisión legal</p>

      <div className="caja-pago">
        <b>Lo más importante: vos nos pagás el {pct}.</b>
        <p>
          Por cada factura que tu cliente pague dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje,
          {' '}{empresa} nos paga el {pct} de esa factura.
        </p>
        <p className="ejemplo-pago">Ejemplo: tu cliente paga una factura de {ej} → nos pagás {ejFee}.</p>
        <p>
          <b>Y nos autorizás a contactar a tus clientes en nombre de {empresa}</b>, desde nuestros propios emails,
          WhatsApp y teléfonos.
        </p>
      </div>

      <div className="condiciones">
        <h4>1. Qué hacemos</h4>
        <p>Hacemos el seguimiento de las facturas vencidas que nos pasás: emails, WhatsApp y una llamada, en nombre de tu empresa y con tono cordial. Si tu cliente discute una factura, lo atiende una persona. No somos una agencia de cobranza de deudores en mora ni hacemos gestión judicial: trabajamos en las primeras semanas después del vencimiento. Si una factura no se cobra, decidís vos el próximo paso.</p>

        <h4>2. Nos autorizás a contactar a tus clientes en tu nombre</h4>
        <p>
          Nos autorizás a escribirles y llamar a tus clientes en nombre de {empresa} para gestionar el cobro de las facturas
          que nos pasás. Los contactamos desde nuestras propias direcciones de email y nuestros números de WhatsApp y
          teléfono, y en cada mensaje nombramos a {empresa}.
        </p>

        <h4>3. Nuestra comisión: la pagás vos</h4>
        <p>
          Nos pagás el {pct} de cada factura que se pague dentro de los {VENTANA_DIAS} días desde nuestro primer mensaje
          sobre esa factura. Si no se paga en ese plazo, no nos debés nada por ella. No hay abono mensual ni costo de alta.
        </p>

        <h4>4. La plata va directo a vos</h4>
        <p>Tu cliente te paga a vos, a tu cuenta, como siempre. Nunca recibimos ni manejamos esa plata. Por eso la comisión te la facturamos aparte.</p>

        <h4>5. Cómo y cuándo te facturamos</h4>
        <p>
          Una vez por mes nos mandás tu lista de facturas pendientes actualizada. La comparamos con la anterior: las
          facturas que ya no figuran, o que marcás como pagadas, cuentan como cobradas. Te mandamos una factura por el {pct}
          {' '}de esas facturas, con el detalle de cada una, y la pagás por transferencia dentro de los 10 días.
        </p>

        <h4>6. Control (auditoría)</h4>
        <p>
          Podemos pedirte el comprobante de pago o el estado de cuenta de las facturas que gestionamos. Si una factura se
          cobró dentro de los {VENTANA_DIAS} días y no figuraba como pagada, la comisión del {pct} se aplica igual.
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

      <label className="acepto">
        <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
        <span>
          Leí y acepto estas condiciones. Entiendo que <b>{empresa} tiene que pagar el {pct}</b> de cada factura que se pague
          dentro de los {VENTANA_DIAS} días desde el primer mensaje. Ejemplo: por una factura de {ej}, pagamos {ejFee}.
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
  const pct = Math.round(COMISION * 100) + '%'
  return (
    <>
      <h2 className="sub-alta">Subí tus facturas vencidas</h2>
      <p className="chico">Excel o CSV. En modo demo se lee solo en tu navegador.</p>
      <CargaFacturas idPaso="alta-entendimos" primerPaso={1} despues={({ validas, total, clientes }) => (
        <div className="paso-demo listo" id="alta-listo">
          <h3><span className="paso-n">✓</span> Así arrancaría tu cuenta</h3>
          <ul className="linea-tiempo">
            <li><b>Día 1</b> Primer email a {clientes} {clientes === 1 ? 'cliente' : 'clientes'}, con copia a {datos.email || 'tu email'}.</li>
            <li><b>Todos los días</b> Te mandamos un resumen: quién abrió, quién respondió, quién pagó.</li>
            <li><b>Día 7</b> WhatsApp a quienes todavía no pagaron.</li>
            <li><b>Día 20</b> Llamada a quienes siguen sin pagar.</li>
            <li><b>Cada mes</b> Comparamos tu lista de facturas y te facturamos el {pct} de lo cobrado.</li>
          </ul>
          <div className="resumen">
            <div><b>{validas.length}</b><span>facturas</span></div>
            <div><b>{pesos(total)}</b><span>a cobrar</span></div>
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
