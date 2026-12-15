// Envío REAL desde la cuenta de ejemplo del panel (usuario "test").
//
// Quién puede: solo quien tiene la "clave de envío" (secreto DEMO_CLAVE_ENVIO, que se carga en Supabase,
// nunca en el repositorio). Con la clave correcta el servidor da un permiso firmado que dura 4 horas.
// Qué sale: un solo email, a la dirección que se escribió en la demo, con una factura INVENTADA que vive
// acá en el servidor (el navegador solo elige cuál y a quién). Nada en masa.
// Límites (en la base): 5 envíos por hora, 20 por día, 3 por día a la misma dirección;
// 5 claves mal por hora por conexión. Los envíos se borran a los 30 días.
// Secretos que usa (Supabase → Edge Functions → Secrets): DEMO_CLAVE_ENVIO y RESEND_API_KEY.

const ORIGENES = ['https://cobranzapyme.com.ar', 'https://www.cobranzapyme.com.ar']
const EMPRESA = 'Metalmecánica Los Aromos SA'
const REMITENTE = 'Cobranza Pyme <gestion@cobranzapyme.com.ar>'
const RESPONDER_A = 'gestion@cobranzapyme.com.ar'
const LOGO = 'https://cobranzapyme.com.ar/logo-email.png'
const HORAS_PERMISO = 4

// Las mismas facturas pendientes que muestra el panel de ejemplo (src/panelDatos.js). Inventadas.
const FACTURAS: Record<string, { cliente: string; numero: string; monto: number; venc: number }> = {
  f9: { cliente: 'Cerámicas Pujato SRL', numero: 'A-0003-00002139', monto: 389000, venc: -2 },
  f12: { cliente: 'Aberturas Roldán SRL', numero: 'B-0004-00000744', monto: 540000, venc: -1 },
}

const URL_BASE = Deno.env.get('SUPABASE_URL') ?? ''
const CLAVE_SERVIDOR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

const enc = new TextEncoder()
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
const sha256 = async (t: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)))

function iguales(a: string, b: string) {
  const x = enc.encode(a), y = enc.encode(b)
  let d = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return d === 0
}

async function firma(texto: string) {
  const clave = await crypto.subtle.importKey('raw', enc.encode((Deno.env.get('DEMO_CLAVE_ENVIO') ?? '') + '|' + CLAVE_SERVIDOR),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', clave, enc.encode(texto)))
}

async function permisoValido(token: unknown) {
  if (typeof token !== 'string' || token.length > 200 || !Deno.env.get('DEMO_CLAVE_ENVIO')) return false
  const [vence, f] = token.split('.')
  if (!/^\d{10}$/.test(vence ?? '') || Number(vence) < Date.now() / 1000) return false
  return iguales(f ?? '', await firma('demo.' + vence))
}

async function rpc(nombre: string, args: Record<string, unknown>) {
  const r = await fetch(`${URL_BASE}/rest/v1/rpc/${nombre}`, {
    method: 'POST',
    headers: { apikey: CLAVE_SERVIDOR, Authorization: `Bearer ${CLAVE_SERVIDOR}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  const datos = await r.json().catch(() => null)
  if (!r.ok) throw new Error(String(datos?.message ?? 'error_base'))
  return datos
}

async function tabla(ruta: string, metodo = 'GET', cuerpo?: unknown) {
  const r = await fetch(`${URL_BASE}/rest/v1/${ruta}`, {
    method: metodo,
    headers: { apikey: CLAVE_SERVIDOR, Authorization: `Bearer ${CLAVE_SERVIDOR}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
  if (!r.ok) throw new Error('error_base')
  return metodo === 'GET' ? r.json() : null
}

const hoyAR = () => {
  const d = new Date(Date.now() - 3 * 3600 * 1000)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
}
const masDias = (d: Date, n: number) => new Date(d.getTime() + n * 86400000)
const isoDia = (d: Date) => d.toISOString().slice(0, 10)
const fechaAR = (d: Date) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
const pesos = (n: number) => '$ ' + new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(n)

function nuevaRef() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const b = crypto.getRandomValues(new Uint8Array(6))
  return [...b].map((x) => letras[x % letras.length]).join('')
}

// Un solo destinatario, con forma de email y de un dominio que exista (no .example, .test, etc.)
function emailValido(t: unknown) {
  if (typeof t !== 'string') return ''
  const e = t.trim().toLowerCase()
  if (e.length > 254 || !/^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e)) return ''
  if (/\.(example|ejemplo|test|invalid|localhost|local)$/.test(e)) return ''
  return e
}

function armarEmail(f: { cliente: string; numero: string; monto: number }, vencimiento: Date, ref: string) {
  const asunto = `Factura ${f.numero} pendiente de pago (ref. ${ref})`
  const texto = [
    'EMAIL DE DEMOSTRACIÓN DE COBRANZA PYME. La empresa, la factura y el monto son inventados: no tenés que pagar nada. Si respondés este email, la respuesta aparece en el panel de la demo.',
    '',
    `Hola, equipo de ${f.cliente}:`,
    '',
    `Les escribimos en nombre de ${EMPRESA}. La factura ${f.numero} por ${pesos(f.monto)} figura pendiente de pago desde el ${fechaAR(vencimiento)}.`,
    '',
    'Si ya la abonaron, respondan este email con el comprobante y la damos por cerrada. Si hay algún problema con la factura, también pueden contarnos acá.',
    '',
    '¡Gracias!',
    'Gestión de cobranzas',
    `Cobranza Pyme, en nombre de ${EMPRESA}`,
    '',
    `Referencia: ${ref} · cobranzapyme.com.ar`,
  ].join('\n')
  const p = (t: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.5;color:#1d1d1b">${t}</p>`
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:24px;background:#f4f4ef;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px">
<img src="${LOGO}" width="200" height="50" alt="Cobranza Pyme" style="display:block;margin:0 0 20px">
<div style="background:#fff6d6;border:1px solid #e8d27a;border-radius:8px;padding:10px 12px;margin:0 0 20px;font-size:13px;line-height:1.45;color:#5c4a00">
<b>Email de demostración.</b> La empresa, la factura y el monto son inventados: no tenés que pagar nada. Si respondés este email, la respuesta aparece en el panel de la demo.</div>
${p(`Hola, equipo de ${f.cliente}:`)}
${p(`Les escribimos en nombre de <b>${EMPRESA}</b>. La factura <b>${f.numero}</b> por <b>${pesos(f.monto)}</b> figura pendiente de pago desde el ${fechaAR(vencimiento)}.`)}
${p('Si ya la abonaron, respondan este email con el comprobante y la damos por cerrada. Si hay algún problema con la factura, también pueden contarnos acá.')}
${p('¡Gracias!<br>Gestión de cobranzas<br>Cobranza Pyme, en nombre de ' + EMPRESA)}
<p style="margin:20px 0 0;font-size:12px;color:#77776f">Referencia: ${ref} · cobranzapyme.com.ar</p>
</div></body></html>`
  return { asunto, texto, html }
}

const ERRORES: Record<string, string> = {
  limite_hora: 'Ya salieron 5 emails de prueba en la última hora. Probá de nuevo más tarde.',
  limite_dia: 'Ya salieron 20 emails de prueba hoy. Probá de nuevo mañana.',
  limite_destino: 'A esa dirección ya le mandamos 3 emails de prueba hoy.',
}

Deno.serve(async (req) => {
  const origen = req.headers.get('origin') ?? ''
  const cors: Record<string, string> = {
    'Access-Control-Allow-Origin': ORIGENES.includes(origen) ? origen : ORIGENES[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
    Vary: 'Origin',
  }
  const responder = (datos: unknown, estado = 200) =>
    new Response(JSON.stringify(datos), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } })
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return responder({ error: 'metodo' }, 405)

  let pedido: Record<string, unknown>
  try { pedido = await req.json() } catch { return responder({ error: 'pedido' }, 400) }
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
  const ipHash = (await sha256('ip|' + ip + '|' + CLAVE_SERVIDOR)).slice(0, 16)

  try {
    // 1) Abrir el envío real con la clave de envío
    if (pedido.accion === 'abrir') {
      const secreto = Deno.env.get('DEMO_CLAVE_ENVIO') ?? ''
      if (!secreto) return responder({ error: 'sin_configurar', mensaje: 'El envío real todavía no está configurado.' }, 503)
      const clave = typeof pedido.clave === 'string' ? pedido.clave.slice(0, 200) : ''
      const ok = iguales(clave, secreto)
      const puede = await rpc('demo_intento_clave', { p_ip_hash: ipHash, p_ok: ok })
      if (!puede) return responder({ error: 'bloqueado', mensaje: 'Demasiados intentos. Probá en una hora.' }, 429)
      if (!ok) return responder({ error: 'clave', mensaje: 'La clave de envío no coincide.' }, 401)
      const vence = String(Math.floor(Date.now() / 1000) + HORAS_PERMISO * 3600)
      return responder({ token: `${vence}.${await firma('demo.' + vence)}`, vence: Number(vence) })
    }

    if (!(await permisoValido(pedido.token))) return responder({ error: 'permiso', mensaje: 'Volvé a ingresar la clave de envío.' }, 401)

    // 2) Mandar un email de reclamo de prueba
    if (pedido.accion === 'enviar') {
      const f = FACTURAS[String(pedido.factura)]
      if (!f) return responder({ error: 'factura', mensaje: 'Esa factura no se puede reclamar desde la demo.' }, 400)
      const para = emailValido(pedido.para)
      if (!para) return responder({ error: 'email', mensaje: 'Escribí un email real, por ejemplo nombre@empresa.com.ar.' }, 400)
      const vencimiento = masDias(hoyAR(), f.venc)
      const ref = nuevaRef()
      const email = armarEmail(f, vencimiento, ref)
      try {
        await rpc('demo_reservar_envio', {
          p_ref: ref, p_factura_demo: String(pedido.factura), p_factura_numero: f.numero, p_cliente: f.cliente,
          p_monto: f.monto, p_vencimiento: isoDia(vencimiento), p_para: para, p_asunto: email.asunto, p_cuerpo: email.texto, p_ip_hash: ipHash,
        })
      } catch (e) {
        const codigo = String((e as Error).message)
        if (ERRORES[codigo]) return responder({ error: codigo, mensaje: ERRORES[codigo] }, 429)
        throw e
      }
      const claveResend = Deno.env.get('RESEND_API_KEY') ?? ''
      if (!claveResend) {
        await tabla(`demo_envios?ref=eq.${ref}`, 'PATCH', { estado: 'sin_configurar' })
        return responder({ error: 'sin_resend', mensaje: 'Falta conectar el servicio de emails en el servidor. No salió nada.', ref }, 503)
      }
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${claveResend}`, 'Content-Type': 'application/json', 'Idempotency-Key': `demo-${ref}` },
        body: JSON.stringify({
          from: REMITENTE, to: [para], reply_to: RESPONDER_A, subject: email.asunto, text: email.texto, html: email.html,
          headers: { 'X-Entity-Ref-ID': ref }, tags: [{ name: 'tipo', value: 'demo' }],
        }),
      })
      const datos = await r.json().catch(() => ({}))
      if (!r.ok) {
        await tabla(`demo_envios?ref=eq.${ref}`, 'PATCH', { estado: 'fallido', error: String(datos?.message ?? r.status).slice(0, 300) })
        return responder({ error: 'envio', mensaje: 'El servidor de email no aceptó el envío. No salió nada.', ref }, 502)
      }
      await tabla(`demo_envios?ref=eq.${ref}`, 'PATCH', { estado: 'enviado', proveedor_mensaje_id: String(datos?.id ?? ''), enviado_en: new Date().toISOString() })
      return responder({ ok: true, ref, asunto: email.asunto, para })
    }

    // 3) Ver si llegaron respuestas a los emails de esta demo
    if (pedido.accion === 'estado') {
      const refs = (Array.isArray(pedido.refs) ? pedido.refs : []).map(String).filter((x) => /^[A-Z0-9]{6}$/.test(x)).slice(0, 10)
      if (!refs.length) return responder({ envios: [] })
      const envios = await tabla(`demo_envios?ref=in.(${refs.join(',')})&select=id,ref,estado,enviado_en`) as Array<Record<string, unknown>>
      const ids = envios.map((e) => e.id).join(',')
      const resp = ids ? await tabla(`correos_entrantes?demo_envio_id=in.(${ids})&select=demo_envio_id,recibido_en,texto,clasificacion,adjuntos&order=recibido_en.asc`) as Array<Record<string, unknown>> : []
      return responder({
        envios: envios.map((e) => ({
          ref: e.ref, estado: e.estado, enviado_en: e.enviado_en,
          respuestas: resp.filter((x) => x.demo_envio_id === e.id).map((x) => ({
            recibido_en: x.recibido_en, texto: String(x.texto ?? '').slice(0, 280), clasificacion: x.clasificacion, adjuntos: x.adjuntos,
          })),
        })),
      })
    }
    return responder({ error: 'accion' }, 400)
  } catch (_e) {
    return responder({ error: 'servidor', mensaje: 'Algo falló en el servidor. Revisá la casilla antes de reintentar.' }, 500)
  }
})
