// Reglas del servicio, datos de ejemplo (ficticios) y textos de la secuencia.

export const COMISION = 0.025 // 2,5% de lo recuperado, sin abono mensual
export const PCT = '2,5%' // cómo se muestra la comisión en el texto
export const VENTANA_DIAS = 60 // cuenta como recuperada si se paga dentro de 60 días del primer mensaje
export const DIAS_AVISO_BAJA = 5 // días hábiles para avisar que una factura salió de la lista por otro motivo

// Cuántos días después del vencimiento empezamos a reclamar (lo elige la empresa y lo puede cambiar en su tablero)
export const DIAS_INICIO = 3
export const opcionInicio = (n) => (Number(n) === 0 ? 'El mismo día' : n + (Number(n) === 1 ? ' día' : ' días') + ' después')
export const OPCIONES_INICIO = [0, 1, 3, 5, 7, 10, 15]
export const textoInicio = (n) => (Number(n) === 0 ? 'el mismo día del vencimiento' : n + (Number(n) === 1 ? ' día' : ' días') + ' después del vencimiento')

// dd/mm/aaaa -> Date (medianoche local), o null si no se entiende
export function aFecha(t) {
  const m = String(t || '').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/)
  if (!m) return null
  const a = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])
  const d = new Date(a, Number(m[2]) - 1, Number(m[1]))
  return d.getMonth() === Number(m[2]) - 1 ? d : null
}

export const hoy0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }

export const pesos = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(Math.round(n || 0))

export const numero = (n) => new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(Math.round(n || 0))

export const fecha = (d) =>
  d ? d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''

// Columnas que necesitamos en el Excel o CSV
export const CAMPOS = [
  { id: 'cliente', nombre: 'Cliente', obligatorio: true, que: 'Razón social de quien te debe', ej: 'Metalúrgica Funes SA',
    alias: ['cliente', 'razon social', 'deudor', 'empresa', 'nombre', 'nombre cliente'] },
  { id: 'email', nombre: 'Email', obligatorio: true, que: 'Correo de contacto para cobranzas', ej: 'pagos@metfunes.example',
    alias: ['email', 'e-mail', 'mail', 'correo', 'correo electronico', 'email contacto'] },
  { id: 'telefono', nombre: 'Teléfono', obligatorio: true, que: 'Celular para WhatsApp y llamadas', ej: '+54 9 341 555-0102',
    alias: ['telefono', 'tel', 'celular', 'whatsapp', 'movil', 'telefono contacto'] },
  { id: 'monto', nombre: 'Monto', obligatorio: true, que: 'Importe pendiente en pesos', ej: '1320000',
    alias: ['monto', 'importe', 'total', 'saldo', 'deuda', 'importe pendiente'] },
  { id: 'factura', nombre: 'Factura', obligatorio: true, que: 'Número de factura o comprobante', ej: 'A-0001-00001251',
    alias: ['factura', 'nro factura', 'numero factura', 'n factura', 'comprobante', 'numero', 'nro'] },
  { id: 'vencimiento', nombre: 'Vencimiento', obligatorio: true, que: 'Fecha de vencimiento (dd/mm/aaaa)', ej: '02/11/2026',
    alias: ['vencimiento', 'vto', 'fecha vencimiento', 'fecha de vencimiento', 'vence'] },
]

export const EJEMPLO = [
  { cliente: 'Metalúrgica Funes SA', email: 'pagos@metfunes.example', telefono: '+54 9 341 555-0102', monto: 1320000, factura: 'A-0001-00001251', vencimiento: '02/11/2026' },
  { cliente: 'Distribuidora Los Álamos SRL', email: 'administracion@losalamos.example', telefono: '+54 9 341 555-0101', monto: 845000, factura: 'A-0001-00001234', vencimiento: '15/10/2026' },
  { cliente: 'Constructora Oroño SA', email: 'tesoreria@corono.example', telefono: '+54 9 341 555-0104', monto: 2480000, factura: 'A-0001-00001198', vencimiento: '08/09/2026' },
  { cliente: 'Agroinsumos del Sur SRL', email: 'cuentas@agrosur.example', telefono: '+54 9 3462 55-0105', monto: 958000, factura: 'A-0001-00001270', vencimiento: '26/11/2026' },
  { cliente: 'Imprenta Pellegrini', email: 'imprenta@pellegrini.example', telefono: '+54 9 341 555-0103', monto: 212500, factura: 'B-0002-00000388', vencimiento: '05/12/2026' },
  { cliente: 'Ferretería Industrial Baigorria', email: 'compras@fibaigorria.example', telefono: '+54 9 341 555-0108', monto: 433000, factura: 'A-0001-00001222', vencimiento: '18/11/2026' },
  { cliente: 'Aberturas Villa Gobernador SRL', email: 'pagos@aberturasvg.example', telefono: '+54 9 341 555-0109', monto: 690000, factura: 'A-0001-00001301', vencimiento: '22/12/2026' },
  { cliente: 'Lácteos Soldini SA', email: 'proveedores@lsoldini.example', telefono: '+54 9 341 555-0110', monto: 1150000, factura: 'A-0001-00001312', vencimiento: '30/12/2026' },
]

// La historia de éxito: del día 1 al día 20, cuando el cliente paga.
// tipo: email | whatsapp | llamada | respuesta | pago
export const HISTORIA = [
  {
    dia: 1, tipo: 'email', estado: 'Enviado · abierto',
    asunto: 'Factura {factura} pendiente de pago',
    texto: 'Hola, equipo de {cliente}: la factura {factura} por {monto} figura pendiente de pago{venc}. Si ya la abonaron, desestimen este mensaje. ¡Gracias!',
  },
  {
    dia: 2, tipo: 'email', estado: 'Enviado · abierto',
    asunto: '¿Les llegó la factura {factura}?',
    texto: 'Se la reenviamos adjunta. Si hay que corregir algún dato, avísennos y la rehacemos hoy.',
  },
  {
    dia: 3, tipo: 'email', estado: 'Enviado · sin respuesta',
    asunto: 'Datos para transferir · {factura}',
    texto: 'Les dejamos los datos para el pago de {monto}. Con el comprobante de transferencia alcanza.',
  },
  {
    dia: 4, tipo: 'email', estado: 'Enviado · sin respuesta',
    asunto: '¿Qué fecha de pago tienen prevista?',
    texto: '¿Nos confirman en qué fecha piensan transferir? Con una fecha estimada nos alcanza.',
  },
  {
    dia: 7, tipo: 'whatsapp', estado: 'Enviado al {telefono} · leído',
    texto: 'Hola, te escribo de {empresa} por la factura {factura} de {monto}. ¿Me confirmás cuándo la pueden pagar?',
  },
  {
    dia: 9, tipo: 'respuesta', estado: '{cliente} respondió',
    texto: '"Hola, sí. Está en el circuito de aprobación, en estos días sale."',
  },
  {
    dia: 14, tipo: 'whatsapp', estado: 'Enviado al {telefono} · leído',
    texto: 'Hola de nuevo. ¿Pudo salir la aprobación? Si querés, dejamos anotada una fecha de pago.',
  },
  {
    dia: 20, tipo: 'llamada', estado: 'Llamada al {telefono} · 3 min',
    texto: '—Te llamo de {empresa} por la factura {factura}.\n—Sí, ya está aprobada.\n—¿La pueden transferir hoy?\n—Sí, la cargo ahora y te mando el comprobante.',
  },
  {
    dia: 20, tipo: 'pago', estado: 'Pago acreditado en tu cuenta',
    texto: '{cliente} transfirió {monto} directo a tu cuenta.',
  },
]

export const rellenar = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''))
