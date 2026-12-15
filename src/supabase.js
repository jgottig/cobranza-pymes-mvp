// Conexión con el backend (Supabase), sin librerías: solo fetch.
//
// Esta clave es la "publishable" de Supabase: es pública a propósito y puede estar en el sitio.
// Lo que protege los datos son las reglas de acceso (RLS) de la base: cada empresa ve solo lo suyo
// y todo cambio pasa por funciones que verifican quién lo pide. Acá NUNCA va una clave secreta
// (service_role), la contraseña de la base ni ningún otro secreto.
export const SUPABASE_URL = 'https://adbiwoseirazgysoamqr.supabase.co'
const CLAVE_PUBLICA = 'sb_publishable_1j-LtBhS1vAQLAFIYVVlhQ_muV9Qztv'

// Versión de los Términos que se acepta en el alta. Tiene que existir y estar vigente en la tabla terminos_versiones.
export const TERMINOS_VERSION = 'borrador-2026-12-15d'

const hayVentana = typeof window !== 'undefined'
const CLAVE_SESION = 'cobranza.sesion'
const CLAVE_REAL = 'cobranza.real'
export const CLAVE_CARGA_PENDIENTE = 'cobranza.cargaPendiente'
export const CLAVE_AVISO_LINK = 'cobranza.avisoLink'

// Cuentas reales: por ahora apagadas en el sitio público (los Términos son un borrador y el email
// de confirmación todavía no llega a cualquiera). Se prenden en este navegador con ?real=1 y se
// apagan con ?real=0. Sin esto, el alta y el panel siguen en modo demo.
export function cuentasReales() {
  if (!hayVentana) return false
  try {
    const q = new URLSearchParams(window.location.search).get('real')
    if (q === '1') localStorage.setItem(CLAVE_REAL, '1')
    if (q === '0') localStorage.removeItem(CLAVE_REAL)
    return localStorage.getItem(CLAVE_REAL) === '1' || !!leerSesion()
  } catch {
    return false
  }
}

/* ---------------- sesión ---------------- */

function leerSesion() {
  try { return JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null') } catch { return null }
}

function guardarSesion(s) {
  if (!s || !s.access_token) { localStorage.removeItem(CLAVE_SESION); return null }
  const expira = s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600)
  const sesion = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: expira, email: s.user?.email || s.email || '' }
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
  return sesion
}

export const haySesion = () => hayVentana && !!leerSesion()
export const emailSesion = () => (hayVentana && leerSesion()?.email) || ''

class ErrorApi extends Error {
  constructor(mensaje, estado, codigo) { super(mensaje); this.estado = estado; this.codigo = codigo }
}

async function pedir(ruta, { metodo = 'GET', cuerpo, token, cabeceras = {} } = {}) {
  const h = { apikey: CLAVE_PUBLICA, ...cabeceras }
  if (token) h.Authorization = 'Bearer ' + token
  if (cuerpo !== undefined) h['Content-Type'] = 'application/json'
  let r
  try {
    r = await fetch(SUPABASE_URL + ruta, { method: metodo, headers: h, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo) })
  } catch {
    throw new ErrorApi('No pudimos conectarnos. Revisá tu conexión y probá de nuevo.', 0)
  }
  const texto = await r.text()
  let datos = null
  try { datos = texto ? JSON.parse(texto) : null } catch { datos = texto }
  if (!r.ok) {
    const msj = (datos && (datos.message || datos.msg || datos.error_description || datos.error)) || 'Algo salió mal (' + r.status + ').'
    throw new ErrorApi(msj, r.status, datos && (datos.code || datos.error_code))
  }
  return datos
}

async function tokenVigente() {
  const s = leerSesion()
  if (!s) throw new ErrorApi('Tu sesión terminó. Volvé a entrar.', 401)
  if (s.expires_at - 60 > Date.now() / 1000) return s.access_token
  try {
    const nueva = await pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', cuerpo: { refresh_token: s.refresh_token } })
    return guardarSesion(nueva).access_token
  } catch {
    localStorage.removeItem(CLAVE_SESION)
    throw new ErrorApi('Tu sesión terminó. Volvé a entrar.', 401)
  }
}

/* ---------------- cuentas ---------------- */

// Crea el usuario. La base arma la empresa, el usuario administrador y la aceptación de los
// Términos en el mismo paso (función alta_desde_registro), con los datos de "alta".
export async function registrar({ email, clave, alta }) {
  // Sin #: el link del email vuelve con la sesión en el # y tomarSesionDelLink la lleva a #panel.
  // Esta dirección tiene que estar en Supabase > Authentication > URL Configuration.
  const volver = window.location.origin + window.location.pathname
  const r = await pedir('/auth/v1/signup?redirect_to=' + encodeURIComponent(volver), {
    metodo: 'POST',
    cuerpo: { email: email.trim(), password: clave, data: { alta } },
  })
  // Si el proyecto pide confirmar el email, no vuelve sesión: llega un email con un link.
  const sesion = r && r.access_token ? guardarSesion(r) : null
  return { sesion, yaExistia: !!(r && r.user && Array.isArray(r.user.identities) && r.user.identities.length === 0) }
}

export async function entrar(email, clave) {
  const r = await pedir('/auth/v1/token?grant_type=password', { metodo: 'POST', cuerpo: { email: email.trim(), password: clave } })
  return guardarSesion(r)
}

export async function salir() {
  const s = leerSesion()
  localStorage.removeItem(CLAVE_SESION)
  if (s) { try { await pedir('/auth/v1/logout', { metodo: 'POST', token: s.access_token }) } catch { /* ya salimos igual */ } }
}

// El link del email de confirmación vuelve con la sesión en el #. La guardamos y dejamos #panel.
export function tomarSesionDelLink() {
  if (!hayVentana) return false
  const h = window.location.hash
  if (/error_description=/.test(h)) {
    // Link vencido o ya usado: lo avisamos en el panel
    const p = new URLSearchParams(h.replace(/^#/, ''))
    try { sessionStorage.setItem(CLAVE_AVISO_LINK, p.get('error_description') || 'El link no sirve.') } catch { /* nada */ }
    window.history.replaceState(null, '', window.location.pathname + window.location.search + '#panel')
    return false
  }
  if (!/access_token=/.test(h)) return false
  const p = new URLSearchParams(h.replace(/^#/, ''))
  guardarSesion({
    access_token: p.get('access_token'), refresh_token: p.get('refresh_token'),
    expires_at: Number(p.get('expires_at')) || undefined, expires_in: Number(p.get('expires_in')) || undefined,
  })
  try { localStorage.setItem(CLAVE_REAL, '1') } catch { /* nada */ }
  window.history.replaceState(null, '', window.location.pathname + window.location.search + '#panel')
  return true
}

// Corre al cargar el sitio, antes de elegir qué vista mostrar.
tomarSesionDelLink()

/* ---------------- datos ---------------- */

export async function leer(tablaYFiltros) {
  return pedir('/rest/v1/' + tablaYFiltros, { token: await tokenVigente() })
}

export async function llamar(funcion, parametros) {
  return pedir('/rest/v1/rpc/' + funcion, { metodo: 'POST', cuerpo: parametros, token: await tokenVigente() })
}

export async function datosPanel() {
  const empresas = await leer('empresas?select=id,razon_social,cuit,email_notificaciones,dias_inicio,estado&order=creada_en')
  const empresa = empresas && empresas[0]
  if (!empresa) return { empresa: null, facturas: [], contactos: [] }
  const id = encodeURIComponent(empresa.id)
  const [facturas, contactos] = await Promise.all([
    leer('facturas?select=id,numero,monto,recuperado,saldo,vencimiento,inicio_reclamo,estado,paso_actual,proximo_paso,proximo_paso_en,pausa_hasta,promesa_fecha,motivo_disputa,primer_contacto_en,pagada_en,deudores(nombre,email,telefono)&empresa_id=eq.' + id + '&order=vencimiento'),
    leer('contactos?select=id,factura_id,direccion,canal,paso,ocurrido_en,asunto,cuerpo,estado_entrega,clasificacion,actor_tipo,monto_recuperado&empresa_id=eq.' + id + '&order=ocurrido_en&limit=5000'),
  ])
  return { empresa, facturas: facturas || [], contactos: contactos || [] }
}

// dd/mm/aaaa → aaaa-mm-dd (lo que espera la base). Si no se entiende, vacío: la base marca esa fila con error.
export function aISO(texto) {
  const m = String(texto || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!m) return ''
  return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
}

export const filasParaBase = (facturas) =>
  facturas.map((f) => ({
    cliente: f.cliente, email: f.email || '', telefono: f.telefono || '', monto: f.monto,
    factura: f.factura, vencimiento: aISO(f.vencimiento) || null, cuit: f.cuit || '',
  }))

export async function subirFacturas(empresaId, facturas, { archivo = '', listaCompleta = false } = {}) {
  return llamar('cargar_facturas', { p_empresa: empresaId, p_filas: filasParaBase(facturas), p_archivo: archivo || null, p_lista_completa: listaCompleta })
}
