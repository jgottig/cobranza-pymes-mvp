import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COMISION, DIAS_INICIO, OPCIONES_INICIO, PCT, fecha, opcionInicio, pesos, textoInicio } from './data.js'
import { EMPRESA_DEMO, ESTADOS, FACTURAS } from './panelDatos.js'
import TableroReal, { IngresoReal } from './PanelReal.jsx'
import { cuentasReales, haySesion, salir as cerrarSesion } from './supabase.js'
import { linkAgenda } from './seo.js'
import { emailReal, pedirDemo } from './demoEnvio.js'
import { diceQuePago, normalizar } from './pago.js'
import { aFechaTexto, aMonto, aTexto, detectar, leerArchivo } from './Carga.jsx'
import { aFecha, hoy0 } from './data.js'

// Panel del cliente: CUENTA DE EJEMPLO (usuario "test").
// El usuario y la contraseña solo abren esta vista con datos inventados (se compara la huella SHA-256).
// No se guardan los datos de la demo y al recargar se cierra. Si quien da la demo usa el envío real, el navegador
// guarda la "clave de envío" que el servidor ya aceptó (se borra en Ajustes; el servidor la verifica igual) y la
// referencia de cada email real que salió, para volver a mostrarlo con sus respuestas al recargar ("Reiniciar demo" lo borra).
// "Generar reclamo" con el email de ejemplo solo cambia lo que se ve. Si quien da la demo escribe un email
// real, se manda UN email de verdad desde gestion@, pero solo con la "clave de envío", que verifica el
// servidor (demoEnvio.js y supabase/functions/demo-reclamo). Las respuestas a ese email aparecen acá.
// Con cuentas reales prendidas (ver supabase.js) aparece además el ingreso con email y contraseña,
// que abre el panel con datos de Supabase (PanelReal.jsx).

const USUARIO_DEMO = EMPRESA_DEMO.usuario
const HUELLA_DEMO = '786ffd852910dc25198b6a77d4580ab5b72690fb43506ac5edd945cfeebfd4c5'
const PAUSA_HORAS = 72
const CLAVE_GUARDADA = 'cp-clave-envio'
const leerClave = () => { try { return window.localStorage.getItem(CLAVE_GUARDADA) || '' } catch { return '' } }
// Emails reales de la demo que salieron desde este navegador: solo la factura, la referencia, el destinatario
// y la hora, para volver a mostrarlos al recargar. "Reiniciar demo" los borra.
const ENVIOS_GUARDADOS = 'cp-demo-envios'
const leerEnvios = () => {
  try {
    const v = JSON.parse(window.localStorage.getItem(ENVIOS_GUARDADOS) || '[]')
    return Array.isArray(v) ? v.filter((g) => g && /^[A-Z0-9]{6}$/.test(g.ref) && FACTURAS.some((f) => f.id === g.id) && Date.now() - g.en < 30 * 86400000) : []
  } catch { return [] }
}
const guardarEnvios = (mapa) => {
  try {
    const lista = Object.entries(mapa).map(([id, e]) => ({ id, ref: e.ref, para: e.para, en: e.en }))
    if (lista.length) window.localStorage.setItem(ENVIOS_GUARDADOS, JSON.stringify(lista)); else window.localStorage.removeItem(ENVIOS_GUARDADOS)
  } catch { /* sin almacenamiento */ }
}
// Saca de una respuesta lo citado del email anterior ("El mié, 16 dic … escribió:", "On … wrote:", líneas con ">")
export const limpiarCita = (texto) => {
  const lineas = String(texto || '').replace(/\r/g, '').split('\n')
  const fin = lineas.findIndex((l, i) => /^\s*>/.test(l)
    || (/^\s*(El|On)\s/i.test(l) && [0, 1, 2].some((k) => /(escribi[oó]|wrote):\s*$/i.test(lineas.slice(i, i + k + 1).join(' ').trim()))))
  const t = (fin === -1 ? lineas : lineas.slice(0, fin)).join('\n').trim()
  return t || '(sin texto)'
}
const guardarClave = (c) => { try { if (c) window.localStorage.setItem(CLAVE_GUARDADA, c); else window.localStorage.removeItem(CLAVE_GUARDADA) } catch { /* sin almacenamiento */ } }
// Cómo leemos cada respuesta (mismas categorías que la base)
const CLASES = {
  pago_informado: 'dice que ya pagó', promesa_pago: 'promete una fecha de pago', pago_parcial: 'habla de un pago parcial',
  pide_plan: 'pide pagar en cuotas', disputa: 'discute la factura', contacto_erroneo: 'dice que no es la persona indicada',
  cambio_contacto: 'pasa otro contacto', pide_datos: 'pide datos para pagar', respuesta_automatica: 'respuesta automática',
  pide_no_contacto: 'pide que no le escribamos', sin_intencion_clara: 'para revisar',
}

const dia = (d) => {
  const x = new Date()
  x.setHours(12, 0, 0, 0)
  x.setDate(x.getDate() + d)
  return x
}
const diasDesde = (cuando) => {
  const t = new Date(cuando ?? Date.now())
  return Number.isNaN(t.getTime()) ? 0 : Math.round((t.setHours(12, 0, 0, 0) - dia(0).getTime()) / 86400000)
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

// Facturas de un Excel o CSV que carga quien prueba la demo. Se leen en el navegador y no se mandan a ningún lado.
const MAX_FILAS = 500
export function desdeArchivo(filas) {
  if (!filas.length) return { error: 'El archivo no tiene filas.' }
  const mapa = detectar(Object.keys(filas[0]))
  const faltan = [['cliente', 'Cliente'], ['monto', 'Monto']].filter(([k]) => !mapa[k]).map(([, n]) => n)
  if (faltan.length) return { error: `No encontramos la columna ${faltan.join(' ni la de ')}. Fijate que la primera fila tenga los títulos, como en el Excel de ejemplo.` }
  const hoy = hoy0()
  const v = (r, k) => (mapa[k] ? r[mapa[k]] : '')
  const facturas = []
  let ignoradas = 0
  for (const r of filas) {
    const cliente = aTexto(v(r, 'cliente')).slice(0, 120)
    const monto = aMonto(v(r, 'monto'))
    if (!cliente || monto == null || monto <= 0 || facturas.length >= MAX_FILAS) { ignoradas++; continue }
    const d = aFecha(aFechaTexto(v(r, 'vencimiento')))
    const venc = d ? Math.round((d - hoy) / 86400000) : 0
    const email = aTexto(v(r, 'email')).slice(0, 254)
    facturas.push({
      id: `c${facturas.length + 1}`, cargada: true, cliente, monto: Math.round(monto * 100) / 100,
      factura: aTexto(v(r, 'factura')).slice(0, 40) || 'Sin número', email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
      venc, inicio: null, estado: 'pendiente', historia: [],
      ultima: venc < 0 ? 'Empieza mañana con el email 1.' : venc === 0 ? 'Vence hoy: si no la paga, empezamos mañana.' : `Vence en ${venc} ${venc === 1 ? 'día' : 'días'}: no le reclamamos antes.`,
    })
  }
  if (!facturas.length) return { error: 'No encontramos facturas con cliente y monto. Revisá el archivo o probá con el Excel de ejemplo.' }
  return { facturas, ignoradas }
}
// Primero lo que necesita algo de vos, después lo que está en curso y al final lo cobrado
const ORDEN = { informado: 0, pendiente: 1, disputa: 2, sinrespuesta: 3, promesa: 4, reclamada: 5, frenada: 6, pagada: 7 }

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
    if (f.cargada) {
      cambiar(f.id, { estado: 'reclamada', inicio: 0, ultima: 'Generaste el reclamo. En la demo no le escribimos a tu cliente.' },
        'Generaste el reclamo desde el panel', 'Email 1: aviso de factura pendiente · simulado, no salió')
      setAviso(`Listo: así arrancaría el reclamo a ${f.cliente}. En la demo no le escribimos a tu cliente. Para ver el email de verdad, poné tu propio email.`)
      return
    }
    cambiar(f.id, { estado: 'reclamada', inicio: 0, ultima: 'Generaste el reclamo: el email 1 sale hoy.' },
      'Generaste el reclamo desde el panel', 'Email 1: aviso de factura pendiente · en cola')
    setAviso(`Listo: el reclamo a ${f.cliente} empezó hoy con el email 1. Con el email de ejemplo no se envía nada.`)
    timers.current.push(setTimeout(() => setFacturas((fs) => fs.map((x) => (x.id === f.id
      ? { ...x, ultima: x.estado === 'reclamada' ? 'Generaste el reclamo: el email 1 ya salió.' : x.ultima, historia: x.historia.map(([d, t]) => [d, t.replace(' · en cola', ' · enviado')]) } : x))), 1500))
  }

  // Envío real: un email de verdad a la dirección que se escribió. Devuelve un mensaje de error o ''.
  const permiso = useRef(null) // { token, vence } solo en memoria
  const [envios, setEnvios] = useState({}) // id de factura -> { ref, para, en, vistas }
  const enviosRef = useRef(envios)
  enviosRef.current = envios
  const hayPermiso = () => !!permiso.current && permiso.current.vence * 1000 > Date.now() + 60000
  const [claveGuardada, setClaveGuardada] = useState(leerClave)
  const claveRef = useRef(claveGuardada)
  claveRef.current = claveGuardada
  const olvidarClave = () => { guardarClave(''); setClaveGuardada(''); permiso.current = null }
  // Pide permiso al servidor con la clave escrita o la guardada. Devuelve un mensaje de error o ''.
  const asegurarPermiso = async (clave) => {
    if (hayPermiso()) return ''
    const guardada = claveRef.current
    const usada = clave || guardada
    if (!usada) return 'Escribí la clave de envío para mandarlo de verdad.'
    const a = await pedirDemo({ accion: 'abrir', clave: usada })
    if (!a.token) {
      if (!clave && guardada && a.error === 'clave') { olvidarClave(); return 'La clave guardada ya no sirve. Escribila de nuevo.' }
      return a.mensaje
    }
    permiso.current = { token: a.token, vence: a.vence }
    if (usada !== guardada) { guardarClave(usada); setClaveGuardada(usada) }
    return ''
  }

  // Marca en la factura el email que salió (también al recargar la página, con la fecha real del envío)
  const marcarEnvio = (id, para, en) => {
    const d = diasDesde(en)
    setFacturas((fs) => fs.map((f) => (f.id === id ? {
      ...f, estado: 'reclamada', inicio: d,
      ultima: `El email 1 salió a ${para}. Si responde, lo vas a ver acá.`,
      historia: [...f.historia, [d, 'Generaste el reclamo desde el panel'], [d, `Email 1: aviso de factura pendiente · enviado a ${para}`]],
    } : f)))
  }
  // Suma a la factura las respuestas nuevas que llegaron a gestion@
  const sumarRespuestas = (id, e, nuevas, avisar) => {
    const ult = nuevas[nuevas.length - 1]
    const cita = `«${limpiarCita(ult.texto).slice(0, 160)}»`
    const clase = (n) => (n.clasificacion === 'sin_intencion_clara' && diceQuePago(normalizar(limpiarCita(n.texto))) ? 'pago_informado' : n.clasificacion)
    const pago = nuevas.some((n) => clase(n) === 'pago_informado')
    setFacturas((fs) => fs.map((f) => (f.id === id ? {
      ...f,
      ...(pago ? { estado: 'informado', pausaHoras: PAUSA_HORAS, comprobante: null } : {}),
      ultima: `Respondió ${cita}`,
      historia: [...f.historia, ...nuevas.map((n) => [diasDesde(n.recibido_en), `Respuesta de ${e.para}: «${limpiarCita(n.texto).slice(0, 160)}»${n.adjuntos ? ` · ${n.adjuntos} adjunto${n.adjuntos > 1 ? 's' : ''}` : ''} · ${CLASES[clase(n)] || 'para revisar'}`]),
        ...(pago ? [[diasDesde(ult.recibido_en), 'Reclamo en pausa hasta 72 h para que confirmes']] : [])],
    } : f)))
    if (avisar) {
      const fac = FACTURAS.find((x) => x.id === id)
      setAviso(`Llegó la respuesta de ${fac ? fac.cliente : 'tu cliente'}${pago ? ': dice que ya pagó. Reclamo en pausa hasta que confirmes.' : '.'}`)
    }
  }
  // Pregunta al servidor por las respuestas a los emails reales de esta demo
  const consultando = useRef(false)
  const consultar = async (avisar) => {
    const lista = Object.entries(enviosRef.current)
    if (!lista.length || consultando.current) return
    consultando.current = true
    try {
      if (await asegurarPermiso()) return
      const r = await pedirDemo({ accion: 'estado', token: permiso.current?.token, refs: lista.map(([, e]) => e.ref) })
      if (r.error === 'permiso') permiso.current = null
      if (!r.envios) return
      for (const env of r.envios) {
        const par = Object.entries(enviosRef.current).find(([, e]) => e.ref === env.ref)
        if (!par) continue
        const [id, e] = par
        const nuevas = (env.respuestas || []).slice(e.vistas)
        if (!nuevas.length) continue
        enviosRef.current = { ...enviosRef.current, [id]: { ...e, vistas: e.vistas + nuevas.length } }
        setEnvios(enviosRef.current)
        sumarRespuestas(id, e, nuevas, avisar)
      }
    } finally { consultando.current = false }
  }

  // Al entrar: vuelve a mostrar los emails reales que ya salieron desde este navegador, con sus respuestas
  const cargado = useRef(false)
  useEffect(() => {
    if (cargado.current) return
    cargado.current = true
    const guardados = leerEnvios()
    if (!guardados.length) return
    const mapa = {}
    for (const g of guardados) { mapa[g.id] = { ref: g.ref, para: g.para, en: g.en, vistas: 0 }; marcarEnvio(g.id, g.para, g.en) }
    enviosRef.current = mapa
    setEnvios(mapa)
    consultar(false)
  }, [])

  // Mientras haya envíos reales de las últimas 24 h, cada 20 segundos mira si llegaron respuestas,
  // y también apenas volvés a esta pestaña (por ejemplo, después de responder desde tu correo).
  const hayRecientes = Object.values(envios).some((e) => Date.now() - e.en < 24 * 3600000)
  useEffect(() => {
    if (!hayRecientes) return undefined
    const t = setInterval(() => { if (!(typeof document !== 'undefined' && document.hidden)) consultar(true) }, 20000)
    const alVolver = () => { if (!document.hidden) consultar(true) }
    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('focus', alVolver)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', alVolver); window.removeEventListener('focus', alVolver) }
  }, [hayRecientes])

  const enviarReal = async (f, para, clave) => {
    const err = await asegurarPermiso(clave)
    if (err) return err
    const r = await pedirDemo({ accion: 'enviar', token: permiso.current.token, factura: f.id, para })
    if (r.error === 'permiso') permiso.current = null
    if (!r.ok) return r.mensaje
    const en = Date.now()
    marcarEnvio(f.id, r.para, en)
    enviosRef.current = { ...enviosRef.current, [f.id]: { ref: r.ref, para: r.para, en, vistas: 0 } }
    setEnvios(enviosRef.current)
    guardarEnvios(enviosRef.current)
    setAviso(`Listo: le mandamos el email 1 a ${r.para} de verdad, desde gestion@cobranzapyme.com.ar. Si responde, la respuesta aparece en esta factura.`)
    return ''
  }

  // Carga un Excel o CSV propio: reemplaza las facturas de ejemplo (solo en este navegador)
  const [archivo, setArchivo] = useState('')
  const [errorCarga, setErrorCarga] = useState('')
  const cargarArchivo = async (file) => {
    if (!file) return
    setErrorCarga(''); setAviso('')
    let res
    try { res = desdeArchivo(await leerArchivo(file)) } catch { res = { error: 'No pudimos leer el archivo. Probá con un .xlsx o un .csv.' } }
    if (res.error) { setErrorCarga(res.error); return }
    guardarEnvios({}); enviosRef.current = {}; setEnvios({})
    setFacturas(res.facturas); setArchivo(file.name.slice(0, 80))
    setAbierta(null); setCifra(null); setFiltroEstado('todas'); setFiltroCliente('')
    const n = res.facturas.length, nc = new Set(res.facturas.map((f) => f.cliente)).size
    setAviso(`Listo: cargamos ${n} ${n === 1 ? 'factura' : 'facturas'} de ${nc} ${nc === 1 ? 'cliente' : 'clientes'}${res.ignoradas ? ` (salteamos ${res.ignoradas} ${res.ignoradas === 1 ? 'fila' : 'filas'} sin cliente o monto)` : ''}. Quedan solo en tu navegador y no le escribimos a nadie.`)
  }

  // Vuelve la demo al principio (no toca la clave guardada ni lo que quedó en el servidor)
  const reiniciar = () => {
    guardarEnvios({})
    enviosRef.current = {}
    setEnvios({})
    setFacturas(copiar())
    setArchivo('')
    setErrorCarga('')
    setAbierta(null)
    setCifra(null)
    setAviso('Listo: la demo volvió al principio, con las facturas de ejemplo.')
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
  // El cliente dijo que pagó pero la plata no aparece: la factura vuelve a "Reclamada" (no a pendiente)
  // y el reclamo sigue desde donde estaba, sin perder lo que ya se mandó.
  const rechazar = (f) => {
    const desde = f.inicio === 0 ? 'hoy' : `el ${fecha(dia(f.inicio ?? 0))}`
    cambiar(f.id, { estado: 'reclamada', comprobante: null, pausaHoras: null, retomada: true,
      ultima: `Ya le reclamamos desde ${desde}. Como el pago no aparece en tu cuenta, seguimos reclamando: el próximo mensaje sale mañana.` },
      'No viste el pago en tu cuenta: el reclamo sigue y el próximo mensaje sale mañana')
    setAviso(`Listo: seguimos reclamándole a ${f.cliente}. El próximo mensaje sale mañana.`)
  }

  // Frenar el reclamo (por ejemplo, si tu cliente y vos están en una discusión): no sale ningún mensaje más.
  // Se puede retomar y vuelve al estado que tenía.
  const frenar = (f) => {
    cambiar(f.id, { estado: 'frenada', estadoPrevio: f.estado, ultimaPrevia: f.ultima, ultima: 'Lo podés retomar cuando quieras.' },
      'Frenaste el reclamo: no sale ningún mensaje más')
    setAviso(`Listo: frenamos el reclamo a ${f.cliente}. No le mandamos más mensajes hasta que lo retomes.`)
  }
  const retomar = (f) => {
    const vuelve = f.estadoPrevio && f.estadoPrevio !== 'frenada' ? f.estadoPrevio : 'reclamada'
    cambiar(f.id, { estado: vuelve, estadoPrevio: null, ultima: vuelve === 'pendiente' ? f.ultimaPrevia : 'Retomaste el reclamo: el próximo mensaje sale mañana.' },
      'Retomaste el reclamo')
    setAviso(`Listo: retomamos el reclamo a ${f.cliente}.`)
  }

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

  // Filtros y orden de la lista. El orden no depende del estado, así una factura no salta de lugar cuando cambia.
  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [filtroCliente, setFiltroCliente] = useState('')
  const [orden, setOrden] = useState('vencidas')
  const porEstado = facturas.reduce((m, f) => ({ ...m, [f.estado]: (m[f.estado] || 0) + 1 }), {})
  const estadosHay = Object.keys(ORDEN).filter((k) => porEstado[k])
  // Si ya no queda ninguna factura en el estado filtrado (por ejemplo, confirmaste la última), vuelve a mostrar todas
  useEffect(() => { if (filtroEstado !== 'todas' && !porEstado[filtroEstado]) setFiltroEstado('todas') }, [filtroEstado, porEstado[filtroEstado]])
  const clientes = [...new Set(facturas.map((f) => f.cliente))].sort((a, b) => a.localeCompare(b, 'es'))
  const ORDENES = {
    vencidas: (a, b) => a.venc - b.venc || b.monto - a.monto,
    mayor: (a, b) => b.monto - a.monto,
    menor: (a, b) => a.monto - b.monto,
  }
  const lista = facturas
    .filter((f) => (filtroEstado === 'todas' || f.estado === filtroEstado) && (!filtroCliente || f.cliente === filtroCliente))
    .sort(ORDENES[orden])
  const hayFiltro = filtroEstado !== 'todas' || filtroCliente
  const limpiar = () => { setFiltroEstado('todas'); setFiltroCliente('') }
  const informadas = facturas.filter((f) => f.estado === 'informado')
  const abrir = (id) => setAbierta(abierta === id ? null : id)
  // El aviso de arriba muestra solo las que dicen que ya pagaron y abre la primera (si ya estaba abierta, la siguiente)
  const verInformadas = () => {
    const enOrden = [...informadas].sort(ORDENES[orden])
    const i = enOrden.findIndex((f) => f.id === abierta)
    const id = enOrden[(i + 1) % enOrden.length].id
    setFiltroEstado('informado'); setFiltroCliente(''); setCifra(null); setAbierta(id)
    setTimeout(() => document.getElementById(`fac-${id}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'center' }), 60)
  }
  const verCifra = (c) => setCifra(cifra === c ? null : c)

  return (
    <div className="tablero simple">
      <div className="tab-cab">
        <div>
          <p className="kicker">Panel de clientes</p>
          <h1 className="tab-nombre">{EMPRESA_DEMO.nombre}</h1>
          <p className="chico">{archivo ? `Tus facturas de ${archivo}, solo en este navegador` : 'Cuenta de ejemplo con datos inventados'} · hoy {fecha(dia(0))}</p>
        </div>
        <div className="tab-acc">
          <label className="boton linea-n cargar-arch" title="Excel o CSV con cliente, email, monto, factura y vencimiento. No sale de tu navegador.">
            Cargar tus facturas
            <input type="file" accept=".xlsx,.xls,.csv" onChange={(x) => { cargarArchivo(x.target.files[0]); x.target.value = '' }} />
          </label>
          <button type="button" className="boton linea-n" onClick={reiniciar} title="Vuelve a las facturas de ejemplo">Reiniciar demo</button>
          <button type="button" className="boton negro-b" onClick={salir}>Salir</button>
        </div>
      </div>

      <div className="p-cifras">
        <button type="button" className={`cifra${cifra === 'cobrar' ? ' activa' : ''}`} aria-expanded={cifra === 'cobrar'} onClick={() => verCifra('cobrar')}>
          <span className="cf-t">Por cobrar</span>
          <b className="cf-n">{pesos(r.aCobrar)}</b>
          <span className="cf-s">{nFacturas(r.abiertas)} abiertas</span>
        </button>
        <button type="button" className={`cifra recupero${cifra === 'recupero' ? ' activa' : ''}`} aria-expanded={cifra === 'recupero'} onClick={() => verCifra('recupero')}>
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
        <button type="button" className="atencion" onClick={verInformadas}>
          <span className="cuenta">{informadas.length}</span>
          {informadas.length === 1 ? 'cliente dice que ya pagó: falta que lo confirmes' : 'clientes dicen que ya pagaron: falta que lo confirmes'}
          <span className="ver">Ver</span>
        </button>
      )}
      {errorCarga && <p className="error error-carga" role="alert">{errorCarga} <a href={`${import.meta.env.BASE_URL}ejemplo-facturas.xlsx`} download>Bajar el Excel de ejemplo</a></p>}
      {aviso && <p className="ok-ajuste" role="status">{aviso}</p>}

      <h2 className="sub-alta">Tus facturas</h2>
      <div className="p-filtros">
        <div className="filtros" role="group" aria-label="Ver por estado">
          <button type="button" className={filtroEstado === 'todas' ? 'activo' : ''} aria-pressed={filtroEstado === 'todas'} onClick={() => setFiltroEstado('todas')}>
            Todas<span>{facturas.length}</span>
          </button>
          {estadosHay.map((k) => (
            <button key={k} type="button" className={filtroEstado === k ? 'activo' : ''} aria-pressed={filtroEstado === k} onClick={() => setFiltroEstado(filtroEstado === k ? 'todas' : k)}>
              {ESTADOS[k].nombre}<span>{porEstado[k]}</span>
            </button>
          ))}
        </div>
        <div className="p-sel">
          <label htmlFor="f-cliente">Cliente
            <select id="f-cliente" value={filtroCliente} onChange={(x) => setFiltroCliente(x.target.value)}>
              <option value="">Todos los clientes</option>
              {clientes.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label htmlFor="f-orden">Ordenar
            <select id="f-orden" value={orden} onChange={(x) => setOrden(x.target.value)}>
              <option value="vencidas">Más vencidas primero</option>
              <option value="mayor">Monto: de mayor a menor</option>
              <option value="menor">Monto: de menor a mayor</option>
            </select>
          </label>
        </div>
      </div>
      {!lista.length && (
        <p className="vacio-f">No hay facturas con estos filtros. <button type="button" className="ver-hist" onClick={limpiar}>Ver todas</button></p>
      )}
      <ul className="facturas">
        {lista.map((f) => (
          <li key={f.id} id={`fac-${f.id}`} className={`fila-fac${abierta === f.id ? ' abierta' : ''}`}>
            <div className="ff-fila">
            <button type="button" className="ff-cab" aria-expanded={abierta === f.id} onClick={() => abrir(f.id)}>
              <span className="ff-quien">
                <b>{f.cliente}</b>
                <span className="chico">{f.factura} · {f.venc < 0
                  ? <>vencida <span className="venc">hace {-f.venc} {f.venc === -1 ? 'día' : 'días'}</span></>
                  : f.venc === 0 ? 'vence hoy' : `vence en ${f.venc} ${f.venc === 1 ? 'día' : 'días'}`}</span>
              </span>
              <span className="ff-der">
                <b className="mono">{pesos(f.monto)}</b>
                <Estado f={f} />
              </span>
            </button>
            {abierta === f.id && f.estado !== 'pagada' && (f.estado === 'frenada'
              ? <button type="button" className="icono-acc retomar" title="Retomar reclamo" aria-label={`Retomar reclamo a ${f.cliente}`} onClick={() => retomar(f)} />
              : <button type="button" className="icono-acc frenar" title="Frenar reclamo en adelante" aria-label={`Frenar reclamo a ${f.cliente} en adelante`} onClick={() => frenar(f)} />)}
            </div>
            {abierta === f.id && (
              <Detalle f={f} generarReclamo={generarReclamo} enviarReal={enviarReal} pideClave={!hayPermiso() && !claveGuardada} confirmar={confirmar} rechazar={rechazar} />
            )}
          </li>
        ))}
      </ul>

      <details className="ajustes">
        <summary>Ajustes</summary>
        <AjusteInicio />
        {claveGuardada && (
          <p className="ajuste">Este navegador recuerda la clave de envío. <button type="button" className="ver-hist" onClick={olvidarClave}>Olvidarla</button></p>
        )}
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

function Detalle({ f, generarReclamo, enviarReal, pideClave, confirmar, rechazar }) {
  const [verHist, setVerHist] = useState(false)
  const [email, setEmail] = useState(f.email || '')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const e = ESTADOS[f.estado]
  const mensajes = f.historia.filter(([, t]) => tipoMensaje(t) !== 'nota').length
  const real = emailReal(email) && email.trim().toLowerCase() !== (f.email || '').toLowerCase()
  const reclamar = async (ev) => {
    ev.preventDefault()
    if (!real) {
      if (email.trim() && email.trim().toLowerCase() !== (f.email || '').toLowerCase()) { setError('Revisá el email: tiene que ser como nombre@empresa.com.ar.'); return }
      generarReclamo(f); return
    }
    if (pideClave && !clave) { setError('Escribí la clave de envío para mandarlo de verdad.'); return }
    setEnviando(true); setError('')
    const err = await enviarReal(f, email.trim(), clave)
    setEnviando(false)
    if (err) setError(err)
  }
  return (
    <div className="ff-det">
      <p><b>{e.que}</b> {f.ultima}{f.estado === 'promesa' ? ` Si no paga el ${fecha(dia(f.promesa))}, el reclamo sigue solo.` : ''}</p>

      {f.estado === 'pendiente' && (
        <form className="det-acc envio" onSubmit={reclamar} noValidate>
          <label className="campo" htmlFor={`em-${f.id}`}>
            Email del cliente
            <input id={`em-${f.id}`} type="email" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck="false"
              value={email} onChange={(x) => { setEmail(x.target.value); setError('') }} />
          </label>
          {real && pideClave && (
            <label className="campo" htmlFor={`cl-${f.id}`}>
              Clave de envío
              <input id={`cl-${f.id}`} type="password" autoComplete="off" value={clave} onChange={(x) => { setClave(x.target.value); setError('') }} />
            </label>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="boton lima" disabled={enviando}
            title={real ? `Sale un email de verdad a ${email.trim()}` : f.cargada ? 'En la demo no le escribimos a tu cliente: poné tu email para verlo de verdad' : 'Con el email de ejemplo no sale nada'}>{enviando ? 'Enviando…' : 'Generar reclamo'}</button>
        </form>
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

      {f.historia.length > 0 && (
        <button type="button" className="ver-hist" aria-expanded={verHist} onClick={() => setVerHist(!verHist)}>
          {verHist ? 'Ocultar conversación' : `Ver conversación (${mensajes} ${mensajes === 1 ? 'mensaje' : 'mensajes'})`}
        </button>
      )}
      {verHist && <Conversacion f={f} />}
    </div>
  )
}

// Historial como conversación: lo que mandamos a la derecha, lo que respondió el cliente a la izquierda
// y los cambios (pausas, confirmaciones) como notas al medio.
const tipoMensaje = (t) => (/^(Respondió|Respuesta de)/.test(t) ? 'entra' : /^(Email \d+|WhatsApp|Llamada):/.test(t) ? 'sale' : 'nota')
const primeraMayus = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t)
const VISTAS = {
  'aviso de factura pendiente': (f) => `Hola, equipo de ${f.cliente}: les escribimos en nombre de ${EMPRESA_DEMO.nombre}. La factura ${f.factura} por ${pesos(f.monto + (f.cobradoParcial || 0))} figura pendiente de pago. ¿Nos confirman cuándo la pueden pagar?`,
  'reenvío de la factura': (f) => `Les reenviamos la factura ${f.factura} en PDF, por si no les llegó.`,
  'datos para transferir': () => `Les dejamos los datos para transferir: cuenta de ${EMPRESA_DEMO.nombre}, terminada en ${EMPRESA_DEMO.cbuFinal}.`,
  'pedido de fecha': () => '¿Nos pasan una fecha estimada de pago?',
  'pedido de fecha de pago': (f) => `Hola, te escribo por la factura ${f.factura} de ${EMPRESA_DEMO.nombre}. ¿Me confirmás la fecha de pago?`,
}

function Conversacion({ f }) {
  return (
    <ol className="conv" aria-label={`Conversación con ${f.cliente}`}>
      {f.historia.map(([d, t], i) => {
        const tipo = tipoMensaje(t)
        const cuando = fecha(dia(d))
        if (tipo === 'nota') return <li key={i} className="cv-nota"><span>{cuando} · {t}</span></li>
        if (tipo === 'sale') {
          const [, canal, resto] = t.match(/^(Email \d+|WhatsApp|Llamada):\s*(.*)$/)
          const [tema, ...meta] = resto.split(' · ')
          const vista = VISTAS[tema] && VISTAS[tema](f)
          return (
            <li key={i} className="cv-sale">
              <div className="burbuja">
                <p className="cv-cab"><b>{canal === 'Llamada' ? 'Llamada nuestra' : `${canal} · lo mandamos`}</b><span>{cuando}</span></p>
                <p className="cv-tema">{primeraMayus(tema)}</p>
                {vista && <p className="cv-texto">{vista}</p>}
                {meta.length > 0 && <p className="cv-meta">{primeraMayus(meta.join(' · '))}</p>}
              </div>
            </li>
          )
        }
        const [texto, ...meta] = t.replace(/^Respuesta de [^:]+:\s*/, '').replace(/^Respondió:?\s*/, '').split(' · ')
        return (
          <li key={i} className="cv-entra">
            <div className="burbuja">
              <p className="cv-cab"><b>{f.cliente} respondió</b><span>{cuando}</span></p>
              <p>{texto.replace(/^[«"](.*)[»"]$/, '$1')}</p>
              {meta.length > 0 && <p className="cv-meta">{primeraMayus(meta.join(' · '))}</p>}
            </div>
          </li>
        )
      })}
    </ol>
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
