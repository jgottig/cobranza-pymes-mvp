// Reglas del servicio, datos de ejemplo (ficticios) y textos de la secuencia.

export const COMISION = 0.03 // 3% de lo recuperado, sin abono mensual
export const VENTANA_DIAS = 60 // cuenta como recuperada si se paga dentro de 60 días del primer mensaje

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
  { id: 'vencimiento', nombre: 'Vencimiento', obligatorio: false, que: 'Fecha de vencimiento (dd/mm/aaaa)', ej: '02/11/2026',
    alias: ['vencimiento', 'vto', 'fecha vencimiento', 'fecha de vencimiento', 'vence'] },
]

export const EJEMPLO = [
  { cliente: 'Metalúrgica Funes SA', email: 'pagos@metfunes.example', telefono: '+54 9 341 555-0102', monto: 1320000, factura: 'A-0001-00001251', vencimiento: '02/11/2026' },
  { cliente: 'Distribuidora Los Álamos SRL', email: 'administracion@losalamos.example', telefono: '+54 9 341 555-0101', monto: 845000, factura: 'A-0001-00001234', vencimiento: '15/10/2026' },
  { cliente: 'Constructora Oroño SA', email: 'tesoreria@corono.example', telefono: '+54 9 341 555-0104', monto: 2480000, factura: 'A-0001-00001198', vencimiento: '08/09/2026' },
  { cliente: 'Agroinsumos del Sur SRL', email: 'cuentas@agrosur.example', telefono: '+54 9 3462 55-0105', monto: 958000, factura: 'A-0001-00001270', vencimiento: '26/11/2026' },
  { cliente: 'Imprenta Pellegrini', email: 'imprenta@pellegrini.example', telefono: '+54 9 341 555-0103', monto: 212500, factura: 'B-0002-00000388', vencimiento: '05/12/2026' },
  { cliente: 'Ferretería Industrial Baigorria', email: 'compras@fibaigorria.example', telefono: '+54 9 341 555-0108', monto: 433000, factura: 'A-0001-00001222', vencimiento: '18/11/2026' },
]

// La historia de éxito: del día 1 al día 20, cuando el cliente paga.
// tipo: email | whatsapp | llamada | respuesta | pago
export const HISTORIA = [
  {
    dia: 1, tipo: 'email', estado: 'Enviado · abierto a las 10:42',
    asunto: 'Factura {factura} pendiente de pago',
    texto: 'Hola, equipo de {cliente}:\n\nLes escribimos de parte de {empresa}. La factura {factura} por {monto} figura pendiente de pago{venc}.\n\nSi ya la abonaron, desestimen este mensaje y gracias. Si no, pueden transferir a los datos de siempre.\n\nSaludos,\nAdministración de {empresa}',
  },
  {
    dia: 2, tipo: 'email', estado: 'Enviado · abierto',
    asunto: '¿Les llegó la factura {factura}?',
    texto: 'Hola de nuevo:\n\nQueremos confirmar que la factura {factura} les haya llegado bien. Se la reenviamos adjunta. Si hay algún dato para corregir (razón social, orden de compra, importe), avísennos y la rehacemos hoy.\n\nGracias,\nAdministración de {empresa}',
  },
  {
    dia: 3, tipo: 'email', estado: 'Enviado · sin respuesta',
    asunto: 'Datos para transferir · factura {factura}',
    texto: 'Hola:\n\nPara que les resulte más fácil, les dejamos los datos para el pago de la factura {factura} ({monto}). Con el comprobante de transferencia alcanza: lo registramos nosotros.\n\nSaludos,\nAdministración de {empresa}',
  },
  {
    dia: 4, tipo: 'email', estado: 'Enviado · sin respuesta',
    asunto: '¿Qué fecha de pago tienen prevista?',
    texto: 'Hola:\n\n¿Nos confirman en qué fecha tienen prevista la transferencia de la factura {factura}? Con una fecha estimada nos alcanza para ordenar nuestra caja.\n\nMuchas gracias,\nAdministración de {empresa}',
  },
  {
    dia: 7, tipo: 'whatsapp', estado: 'Enviado al {telefono} · leído',
    texto: 'Hola, ¿qué tal? Te escribo de {empresa} por la factura {factura} de {monto}. ¿Me confirmás cuándo la pueden pagar? Si ya está paga, avisame y lo marco. ¡Gracias!',
  },
  {
    dia: 9, tipo: 'respuesta', estado: 'Respuesta de {cliente} por WhatsApp',
    texto: '"Hola, sí. La factura está en el circuito de aprobación, en estos días sale."',
  },
  {
    dia: 14, tipo: 'whatsapp', estado: 'Enviado al {telefono} · leído',
    texto: 'Hola de nuevo, soy de {empresa}. ¿Pudo salir la aprobación de la factura {factura}? Si te sirve, agendamos una fecha de pago y la dejo anotada.',
  },
  {
    dia: 20, tipo: 'llamada', estado: 'Llamada al {telefono} · 3 min 40 s',
    texto: '—Hola, ¿hablo con administración de {cliente}? Te llamo de parte de {empresa} por la factura {factura} de {monto}.\n—Sí, justo la tengo acá. Ya está aprobada.\n—Buenísimo. ¿La pueden transferir hoy?\n—Sí, la cargo ahora en el banco y te mando el comprobante.\n—Perfecto, muchas gracias.',
  },
  {
    dia: 20, tipo: 'pago', estado: 'Pago acreditado en tu cuenta',
    texto: '{cliente} transfirió {monto}. La plata entró directo a tu cuenta: nunca pasa por nosotros.',
  },
]

export const rellenar = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''))
