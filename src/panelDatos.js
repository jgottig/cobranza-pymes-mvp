// Datos de muestra de la cuenta de ejemplo (usuario "test"). TODO es inventado: empresas, personas,
// CUIT, cuentas y montos. No sale de ninguna base real.

export const EMPRESA_DEMO = {
  nombre: 'Metalmecánica Los Aromos SA',
  usuario: 'test',
  cbuFinal: '4821', // últimos 4 dígitos de una cuenta inventada
}

// Estados de cada factura reclamada
export const ESTADOS = {
  pendiente: { nombre: 'Pendiente', clase: 'e-pend', que: 'Todavía no empezamos a reclamar.' },
  reclamada: { nombre: 'Reclamada', clase: 'e-recl', que: 'Le estamos escribiendo al cliente.' },
  promesa: { nombre: 'Promesa de pago', clase: 'e-prom', que: 'El cliente dio una fecha de pago.' },
  informado: { nombre: 'Pago informado', clase: 'e-info', que: 'El cliente dice que pagó. Falta que confirmes.' },
  pagada: { nombre: 'Pagada', clase: 'e-paga', que: 'Confirmaste que la plata entró.' },
  disputa: { nombre: 'En disputa', clase: 'e-disp', que: 'El cliente discute la factura. La atiende una persona.' },
  sinrespuesta: { nombre: 'Sin respuesta', clase: 'e-sinr', que: 'No contestó a ningún mensaje todavía.' },
  frenada: { nombre: 'Reclamo frenado', clase: 'e-fren', que: 'Frenaste el reclamo: no le mandamos más mensajes.' },
}

// d = días desde hoy (negativo = pasado). Así la demo siempre se ve actual.
export const FACTURAS = [
  {
    id: 'f1', cliente: 'Frigorífico Las Tunas SA', factura: 'A-0003-00002114', monto: 845000, venc: -38, inicio: -12,
    estado: 'informado', pausaHoras: 41,
    ultima: 'Respondió "ya pagué" y mandó el comprobante.',
    historia: [[-12, 'Email 1: aviso de factura pendiente'], [-11, 'Email 2: reenvío de la factura'], [-9, 'Email 3: datos para transferir'], [-5, 'WhatsApp: pedido de fecha de pago'], [-1, 'Respondió: "Ya está pagada, les adjunto el comprobante." · 1 adjunto'], [-1, 'Reclamo en pausa hasta 72 h para que confirmes']],
    comprobante: {
      archivo: 'comprobante-transferencia.pdf', ok: true,
      checks: [
        ['Cuenta de destino', 'Es tu cuenta (CBU terminado en 4821)', true],
        ['Monto', '$ 845.000, igual a la factura', true],
        ['Fecha', 'Hace 1 día, después del primer reclamo', true],
        ['Nro. de operación', 'No se usó en otro comprobante', true],
      ],
      veredicto: 'Parece válido. Fijate que la plata haya entrado y confirmalo.',
    },
  },
  {
    id: 'f2', cliente: 'Plásticos Arroyo Seco SRL', factura: 'A-0003-00002098', monto: 433000, venc: -51, inicio: -20,
    estado: 'informado', pausaHoras: 66,
    ultima: 'Mandó un comprobante por un monto menor.',
    historia: [[-20, 'Email 1: aviso de factura pendiente'], [-19, 'Email 2: reenvío de la factura'], [-17, 'Email 3: datos para transferir'], [-13, 'WhatsApp: pedido de fecha de pago'], [-6, 'WhatsApp: segundo recordatorio'], [0, 'Respondió: "Ya pagamos, va el comprobante." · 1 adjunto'], [0, 'Reclamo en pausa hasta 72 h para que confirmes']],
    comprobante: {
      archivo: 'foto-transferencia.jpg', ok: false,
      checks: [
        ['Cuenta de destino', 'Es tu cuenta (CBU terminado en 4821)', true],
        ['Monto', '$ 400.000: faltan $ 33.000', false],
        ['Fecha', 'Hoy, después del primer reclamo', true],
        ['Nro. de operación', 'No se usó en otro comprobante', true],
      ],
      veredicto: 'Pago parcial. Si confirmás, seguimos reclamando los $ 33.000 que faltan.',
    },
  },
  {
    id: 'f3', cliente: 'Transportes Ruta Once SRL', factura: 'A-0003-00002120', monto: 1320000, venc: -44, inicio: -20,
    estado: 'pagada', pagoDia: -0,
    ultima: 'Pagó después de la llamada del día 20.',
    historia: [[-20, 'Email 1: aviso de factura pendiente'], [-19, 'Email 2: reenvío de la factura'], [-18, 'Email 3: datos para transferir'], [-17, 'Email 4: pedido de fecha'], [-14, 'WhatsApp: recordatorio'], [-7, 'WhatsApp: segundo recordatorio'], [-1, 'Llamada: dijo que transfería hoy'], [0, 'Confirmaste el pago']],
  },
  {
    id: 'f4', cliente: 'Molienda San Carlos SA', factura: 'A-0003-00002087', monto: 2480000, venc: -60, inicio: -25,
    estado: 'promesa', promesa: 3,
    ultima: 'Prometió pagar por WhatsApp.',
    historia: [[-25, 'Email 1: aviso de factura pendiente'], [-24, 'Email 2: reenvío de la factura'], [-22, 'Email 3: datos para transferir'], [-18, 'WhatsApp: pedido de fecha de pago'], [-2, 'Respondió: "La pagamos el viernes"'], [-2, 'Promesa registrada. Si no paga, el reclamo sigue solo.']],
  },
  {
    id: 'f5', cliente: 'Envases del Carcarañá SRL', factura: 'B-0004-00000731', monto: 212500, venc: -35, inicio: -16,
    estado: 'reclamada',
    ultima: 'Promesa incumplida: el reclamo se reanudó solo.',
    historia: [[-16, 'Email 1: aviso de factura pendiente'], [-15, 'Email 2: reenvío de la factura'], [-12, 'Respondió: "Pagamos el lunes"'], [-8, 'Pasó la fecha y no pagó: reclamo reanudado'], [-7, 'WhatsApp: recordatorio amable'], [-2, 'WhatsApp: segundo recordatorio']],
  },
  {
    id: 'f6', cliente: 'Talleres Villa Amelia SA', factura: 'A-0003-00002131', monto: 958000, venc: -29, inicio: -6,
    estado: 'reclamada',
    ultima: 'Abrió el email 3.',
    historia: [[-6, 'Email 1: aviso de factura pendiente'], [-5, 'Email 2: reenvío de la factura'], [-4, 'Email 3: datos para transferir'], [-3, 'Email 4: pedido de fecha']],
  },
  {
    id: 'f7', cliente: 'Química Bermejo SRL', factura: 'A-0003-00002075', monto: 1105000, venc: -72, inicio: -30,
    estado: 'disputa',
    ultima: 'Dice que la mercadería llegó con faltantes.',
    historia: [[-30, 'Email 1: aviso de factura pendiente'], [-29, 'Email 2: reenvío de la factura'], [-27, 'Respondió: "Nos faltaron 20 piezas del remito"'], [-27, 'Reclamo pausado. Lo atiende una persona y te avisamos.']],
  },
  {
    id: 'f8', cliente: 'Agroservicios Monje SA', factura: 'A-0003-00002102', monto: 677000, venc: -41, inicio: -22,
    estado: 'sinrespuesta',
    ultima: 'Sin respuesta a 4 emails y 2 WhatsApp. Llamada mañana.',
    historia: [[-22, 'Email 1: aviso de factura pendiente'], [-21, 'Email 2: reenvío de la factura'], [-19, 'Email 3: datos para transferir'], [-18, 'Email 4: pedido de fecha'], [-15, 'WhatsApp: recordatorio'], [-8, 'WhatsApp: segundo recordatorio']],
  },
  {
    id: 'f9', cliente: 'Cerámicas Pujato SRL', factura: 'A-0003-00002139', monto: 389000, venc: -2, inicio: null, empieza: 1,
    email: 'pagos@ceramicaspujato.ejemplo',
    estado: 'pendiente',
    ultima: 'Empieza mañana con el email 1.',
    historia: [],
  },
  {
    id: 'f12', cliente: 'Aberturas Roldán SRL', factura: 'B-0004-00000744', monto: 540000, venc: -1, inicio: null, empieza: 2,
    email: 'administracion@aberturasroldan.ejemplo',
    estado: 'pendiente',
    ultima: 'Empieza en 2 días con el email 1.',
    historia: [],
  },
  {
    id: 'f10', cliente: 'Electricidad Fighiera SA', factura: 'A-0003-00002066', monto: 1560000, venc: -48, inicio: -28,
    estado: 'pagada', pagoDia: -9,
    ultima: 'Pagó con el WhatsApp del día 14.',
    historia: [[-28, 'Email 1: aviso de factura pendiente'], [-27, 'Email 2: reenvío de la factura'], [-25, 'Email 3: datos para transferir'], [-24, 'Email 4: pedido de fecha'], [-14, 'WhatsApp: recordatorio'], [-10, 'Respondió: "Transferido, les mando el comprobante." · 1 adjunto'], [-9, 'Confirmaste el pago']],
  },
  {
    id: 'f11', cliente: 'Logística Timbúes SRL', factura: 'B-0004-00000719', monto: 295000, venc: -33, inicio: -18,
    estado: 'pagada', pagoDia: -13,
    ultima: 'Pagó después del email 3.',
    historia: [[-18, 'Email 1: aviso de factura pendiente'], [-17, 'Email 2: reenvío de la factura'], [-15, 'Email 3: datos para transferir'], [-13, 'Confirmaste el pago']],
  },
]
