// Guarda cada email que llega a gestion@cobranzapyme.com.ar.
//
// Lo llama el Worker de Cloudflare (cloudflare/gestion-worker.js) con el email crudo y la frase compartida
// entre el Worker y Supabase (cargada como secreto en Supabase → Edge Functions → Secrets).
// Si el email responde a uno de la demo (por la referencia del asunto o del texto citado), queda unido a ese envío
// y aparece en el panel. Lo clasifica con reglas simples (ya pagué, promesa, disputa, etc.).

import PostalMime from 'npm:postal-mime@2.4.4'

const URL_BASE = Deno.env.get('SUPABASE_URL') ?? ''
const CLAVE_SERVIDOR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const MAX_BYTES = 1_000_000

const enc = new TextEncoder()
function iguales(a: string, b: string) {
  const x = enc.encode(a), y = enc.encode(b)
  let d = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return d === 0
}

async function base(ruta: string, metodo = 'GET', cuerpo?: unknown) {
  const r = await fetch(`${URL_BASE}/rest/v1/${ruta}`, {
    method: metodo,
    headers: { apikey: CLAVE_SERVIDOR, Authorization: `Bearer ${CLAVE_SERVIDOR}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  })
  if (r.status === 409) return 'repetido'
  if (!r.ok) throw new Error('error_base ' + r.status)
  return metodo === 'GET' ? r.json() : null
}

// Saca lo citado de emails anteriores ("El ... escribió:", líneas con ">", firmas de celular)
export function sinCitas(texto: string) {
  const lineas = texto.replace(/\r/g, '').split('\n')
  const fin = lineas.findIndex((l, i) =>
    /^\s*>/.test(l) ||
    // "El mié, 16 dic 2026 a las 11:04, Nombre (<correo>)\nescribió:" puede venir partido en 2 o 3 líneas
    (/^\s*(El|On)\s/i.test(l) && [0, 1, 2].some((k) => /(escribi[oó]|wrote):\s*$/i.test(lineas.slice(i, i + k + 1).join(' ').trim()))) ||
    /^\s*-{2,}\s*(Mensaje original|Original Message)/i.test(l) ||
    /^\s*(De|From):\s.+@/i.test(l) ||
    /^\s*Enviado desde mi /i.test(l))
  return (fin === -1 ? lineas : lineas.slice(0, fin)).join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

const NO = /\bno (lo |la |los |las |se lo |se la |te lo |te la )?(pague|pagamos|abone|abonamos|transferi|transferimos|deposite|depositamos)\b/
const SING = /\b(ya|lo|la|los|las|se lo|se la|te lo|te la|les|se las|se los)\s+(pague|abone|transferi|deposite|pagaron|abonaron|transfirieron|depositaron)\b/
const PLU_YA = /\bya (lo |la |los |las |se lo |se la |te lo |te la )?(pagamos|abonamos|transferimos|depositamos)\b/
const PLU_PAS = /\b(pagamos|abonamos|transferimos|depositamos)\b[^.\n]{0,40}\b(ayer|la semana pasada|el mes pasado|hace (unos |un par de |dos |tres |\d+ )?dias|el \w+ pasado)\b/
const COMP = /\b(adjunto|te paso|te mando|te envio|les paso|les mando|les envio|envio|mando) (el |la |los )?(comprobante|transferencia)/
const ESTA = /\b(esta|estan|fue|fueron|quedo|quedaron) (pagada|pagadas|pagado|pagados|paga|abonada|abonadas|abonado|saldada|saldado)\b|\bya (pagada|pagado|abonada|abonado|saldada)\b/
const SE = /\bse (pago|abono|transfirio|deposito)\b/
// Frases de "ya pagué" (el texto llega en minúsculas y sin tildes). "Pagamos" sola puede ser futuro, así que pide "ya" o un pasado.
export const diceQuePago = (t: string) => {
  if (NO.test(t)) return false
  return SING.test(t) || PLU_YA.test(t) || PLU_PAS.test(t) || COMP.test(t) || ESTA.test(t) || SE.test(t)
}

export function clasificar(asunto: string, texto: string, automatico: boolean) {
  const t = `${asunto}\n${texto}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (automatico || /respuesta automatica|fuera de la oficina|out of office|auto.?reply|vacaciones hasta/.test(t)) return 'respuesta_automatica'
  if (/no (me|nos) (escriban|contacten|manden)|dejen de (escribir|mandar)|dar(me|nos)? de baja|no contactar/.test(t)) return 'pide_no_contacto'
  if (/no (soy|somos) (de|el|la|los)|se equivocaron|direccion equivocada|ya no trabaja|no corresponde a esta (empresa|casilla)/.test(t)) return 'contacto_erroneo'
  if (/no corresponde|esta mal|error en la factura|nota de credito|no (recibimos|llego) (la mercaderia|el pedido|el servicio)|reclamo|no la reconocemos/.test(t)) return 'disputa'
  if (/pago parcial|una parte|pagamos parte|resto (lo|la) (pagamos|transferimos)/.test(t)) return 'pago_parcial'
  if (diceQuePago(t)) return 'pago_informado'
  if (/cuotas|plan de pago|financiar/.test(t)) return 'pide_plan'
  if (/(pagamos|pago|pagaremos|transferimos|abonamos|sale|saldra) (el|la|este|esta|mañana|manana|hoy|en)|la semana que viene|proxima semana|fin de mes/.test(t)) return 'promesa_pago'
  if (/cbu|alias|datos (para|de) (la )?(transferencia|pago)|reenvi|copia de la factura|me pasas la factura/.test(t)) return 'pide_datos'
  return 'sin_intencion_clara'
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('metodo', { status: 405 })
  const secreto = Deno.env.get('ENTRANTE_SECRETO') ?? ''
  if (!secreto || !iguales(req.headers.get('x-clave-entrante') ?? '', secreto)) return new Response('no', { status: 401 })
  const crudo = new Uint8Array(await req.arrayBuffer())
  if (crudo.length > MAX_BYTES) return new Response('grande', { status: 413 })

  const email = await PostalMime.parse(crudo)
  const asunto = String(email.subject ?? '').slice(0, 300)
  const textoCompleto = String(email.text ?? (email.html ?? '').replace(/<[^>]+>/g, ' ')).slice(0, 50000)
  const texto = sinCitas(textoCompleto).slice(0, 4000)
  const cab = (n: string) => (email.headers ?? []).find((h: { key: string }) => h.key === n)?.value ?? ''
  const automatico = /auto-(replied|generated)/i.test(cab('auto-submitted')) || /auto_reply|bulk/i.test(cab('precedence'))
  const de = String(email.from?.address ?? req.headers.get('x-de') ?? '').toLowerCase().slice(0, 254)

  // ¿Responde a un email de la demo? Primero por la referencia, si no por el remitente (últimos 7 días)
  const ref = (asunto.match(/ref\.?\s*([A-Z0-9]{6})\b/i) ?? textoCompleto.match(/Referencia:\s*([A-Z0-9]{6})\b/i))?.[1]?.toUpperCase() ?? null
  let demoId: number | null = null
  if (ref) {
    const filas = await base(`demo_envios?ref=eq.${ref}&select=id`) as Array<{ id: number }>
    demoId = filas[0]?.id ?? null
  }
  if (!demoId && de && /^[^\s@,;<>()]+@[^\s@,;<>()]+$/.test(de)) {
    const desde = new Date(Date.now() - 7 * 86400000).toISOString()
    const filas = await base(`demo_envios?para=eq.${encodeURIComponent(de)}&creado_en=gt.${desde}&estado=eq.enviado&select=id&order=creado_en.desc&limit=1`) as Array<{ id: number }>
    demoId = filas[0]?.id ?? null
  }

  const resultado = await base('correos_entrantes', 'POST', {
    de,
    para: String(req.headers.get('x-para') ?? (email.to?.[0]?.address ?? '')).toLowerCase().slice(0, 254),
    asunto,
    texto,
    mensaje_id: email.messageId ? String(email.messageId).slice(0, 300) : null,
    en_respuesta_a: email.inReplyTo ? String(email.inReplyTo).slice(0, 300) : null,
    ref,
    demo_envio_id: demoId,
    clasificacion: clasificar(asunto, texto, automatico),
    adjuntos: Math.min((email.attachments ?? []).length, 50),
    tamano: crudo.length,
  })
  return new Response(resultado === 'repetido' ? 'repetido' : 'ok')
})
