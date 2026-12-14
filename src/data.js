// Datos de ejemplo (ficticios) y reglas del servicio.

export const COMISION = 0.05 // 5% de lo recuperado, sin abono mensual
export const VENTANA_DIAS = 60 // cuenta como recuperada si se paga dentro de 60 días del primer mensaje
export const DIAS_HASTA_PRIMER_CONTACTO = 3 // empezamos a contactar 3 días después del vencimiento

const DIA = 86400000

export function hoy() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function sumarDias(fecha, n) {
  return new Date(fecha.getTime() + n * DIA)
}

export function diasEntre(a, b) {
  return Math.round((b - a) / DIA)
}

export const pesos = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)

export const fecha = (d) =>
  d ? d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'

// La escalera de recordatorios. "dia" cuenta desde el primer mensaje.
export const ESCALERA = [
  {
    dia: 0,
    canal: 'Email',
    titulo: 'Recordatorio amable',
    asunto: 'Factura {nro} vencida el {venc}',
    texto:
      'Hola, equipo de {cliente}:\n\nLes escribimos de parte de {empresa}. Según nuestros registros, la factura {nro} por {monto} venció el {venc}.\n\nSi ya la abonaron, desestimen este mensaje y gracias. Si no, pueden transferir a los datos de siempre. Ante cualquier duda, respondan este correo.\n\nSaludos,\nAdministración de {empresa}',
  },
  {
    dia: 4,
    canal: 'Email',
    titulo: 'Segundo aviso',
    asunto: 'Seguimos esperando el pago de la factura {nro}',
    texto:
      'Hola, equipo de {cliente}:\n\nVolvemos a escribirles por la factura {nro} de {monto}, que lleva {dias} días vencida. ¿Nos confirman una fecha de pago? Si hay algún problema con la factura, avísennos y lo revisamos.\n\nGracias,\nAdministración de {empresa}',
  },
  {
    dia: 8,
    canal: 'WhatsApp',
    titulo: 'Mensaje directo',
    texto:
      'Hola, ¿qué tal? Te escribo de {empresa} por la factura {nro} de {monto}, vencida hace {dias} días. ¿Me confirmás cuándo la pueden pagar? Si ya está paga, avisame y lo marco. ¡Gracias!',
  },
  {
    dia: 13,
    canal: 'WhatsApp',
    titulo: 'Propuesta de fecha',
    texto:
      'Hola de nuevo, soy de {empresa}. La factura {nro} sigue pendiente. ¿Te sirve que agendemos una fecha de pago? Respondeme con un día y lo dejamos anotado.',
  },
  {
    dia: 20,
    canal: 'Llamada',
    titulo: 'Llamada de una persona del equipo',
    texto:
      'Guion: "Hola, ¿hablo con administración de {cliente}? Te llamo de parte de {empresa} por la factura {nro} de {monto}, vencida hace {dias} días. ¿Me podés decir cuándo está prevista la transferencia?" Se anota la fecha prometida y se manda confirmación por WhatsApp.',
  },
  {
    dia: 30,
    canal: 'Voz IA',
    titulo: 'Llamada con voz IA',
    proximamente: true,
    texto:
      'Próximamente: una llamada automática con voz natural que pregunta la fecha de pago y la deja registrada en el panel.',
  },
  {
    dia: 45,
    canal: 'Aviso a vos',
    titulo: 'Te avisamos para decidir',
    texto:
      'Si después de 45 días no hay respuesta, te avisamos con el historial completo para que decidas el próximo paso con ese cliente.',
  },
]

export function rellenar(texto, v) {
  return texto.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? `{${k}}`))
}

// Facturas ficticias: [cliente, cuit, email, telefono, nro, monto, días desde el vencimiento, pagada X días después del primer mensaje]
const FILAS = [
  ['Distribuidora Los Álamos SRL', '30-71234567-1', 'administracion@losalamos.example', '+54 9 341 555-0101', 'A-0001-00001234', 845000, 62, null],
  ['Distribuidora Los Álamos SRL', '30-71234567-1', 'administracion@losalamos.example', '+54 9 341 555-0101', 'A-0001-00001262', 390000, 31, null],
  ['Metalúrgica Funes SA', '30-70987654-2', 'pagos@metfunes.example', '+54 9 341 555-0102', 'A-0001-00001251', 1320000, 44, null],
  ['Imprenta Pellegrini', '20-28765432-3', 'imprenta@pellegrini.example', '+54 9 341 555-0103', 'B-0002-00000388', 212500, 9, null],
  ['Constructora Oroño SA', '30-71555222-4', 'tesoreria@corono.example', '+54 9 341 555-0104', 'A-0001-00001198', 2480000, 97, null],
  ['Constructora Oroño SA', '30-71555222-4', 'tesoreria@corono.example', '+54 9 341 555-0104', 'A-0001-00001240', 610000, 52, null],
  ['Agroinsumos del Sur SRL', '30-71888333-5', 'cuentas@agrosur.example', '+54 9 3462 55-0105', 'A-0001-00001270', 958000, 18, null],
  ['Transportes Fisherton SRL', '30-71444111-6', 'admin@tfisherton.example', '+54 9 341 555-0106', 'A-0001-00001275', 174000, 5, null],
  ['Estudio Gráfico Alberdi', '20-31222444-7', 'hola@egalberdi.example', '+54 9 341 555-0107', 'B-0002-00000401', 98500, 2, null],
  ['Ferretería Industrial Baigorria', '30-71666777-8', 'compras@fibaigorria.example', '+54 9 341 555-0108', 'A-0001-00001222', 433000, 26, null],
  // Ya pagadas después de nuestros mensajes
  ['Metalúrgica Funes SA', '30-70987654-2', 'pagos@metfunes.example', '+54 9 341 555-0102', 'A-0001-00001180', 760000, 70, 21],
  ['Agroinsumos del Sur SRL', '30-71888333-5', 'cuentas@agrosur.example', '+54 9 3462 55-0105', 'A-0001-00001195', 1185000, 58, 9],
  ['Transportes Fisherton SRL', '30-71444111-6', 'admin@tfisherton.example', '+54 9 341 555-0106', 'A-0001-00001201', 322000, 40, 14],
  ['Ferretería Industrial Baigorria', '30-71666777-8', 'compras@fibaigorria.example', '+54 9 341 555-0108', 'A-0001-00001166', 540000, 88, 33],
  ['Imprenta Pellegrini', '20-28765432-3', 'imprenta@pellegrini.example', '+54 9 341 555-0103', 'B-0002-00000352', 156000, 35, 4],
]

export function facturasDeEjemplo() {
  const h = hoy()
  return FILAS.map(([cliente, cuit, email, tel, nro, monto, dVenc, pagoTras], i) => {
    const venc = sumarDias(h, -dVenc)
    const f = { id: 'f' + i, cliente, cuit, email, tel, nro, monto, venc, pagadaEl: null }
    if (pagoTras != null) f.pagadaEl = sumarDias(venc, DIAS_HASTA_PRIMER_CONTACTO + pagoTras)
    return f
  })
}

// Primer mensaje de una factura (null si todavía no corresponde contactar)
export function primerMensaje(f, h = hoy()) {
  const d = sumarDias(f.venc, DIAS_HASTA_PRIMER_CONTACTO)
  return d <= h ? d : null
}

// Recuperada = pagada dentro de los 60 días desde el primer mensaje
export function esRecuperada(f) {
  if (!f.pagadaEl) return false
  const p = sumarDias(f.venc, DIAS_HASTA_PRIMER_CONTACTO)
  const d = diasEntre(p, f.pagadaEl)
  return d >= 0 && d <= VENTANA_DIAS
}

export function agruparDeudores(facturas, h = hoy()) {
  const map = new Map()
  for (const f of facturas) {
    if (f.pagadaEl || f.venc >= h) continue
    if (!map.has(f.cliente)) map.set(f.cliente, { cliente: f.cliente, cuit: f.cuit, email: f.email, tel: f.tel, facturas: [] })
    map.get(f.cliente).facturas.push(f)
  }
  return [...map.values()]
    .map((d) => {
      const total = d.facturas.reduce((s, f) => s + f.monto, 0)
      const masVieja = d.facturas.reduce((a, b) => (a.venc < b.venc ? a : b))
      const atraso = diasEntre(masVieja.venc, h)
      const inicio = primerMensaje(masVieja, h)
      const diasSecuencia = inicio ? diasEntre(inicio, h) : null
      let etapa = -1
      if (diasSecuencia != null) ESCALERA.forEach((p, i) => { if (!p.proximamente && p.dia <= diasSecuencia) etapa = i })
      return { ...d, total, masVieja, atraso, inicio, diasSecuencia, etapa }
    })
    .sort((a, b) => b.total - a.total)
}
