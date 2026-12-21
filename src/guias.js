// Guías para pymes: cada una tiene su propia URL (/guias/<slug>/), se prerenderiza a HTML
// y va en el sitemap, en llms.txt y en llms-full.txt. Sin JSX ni dependencias: lo usa también Node.
//
// Bloques: ['h2', texto] · ['p', texto] · ['ul', [items]] · ['ol', [items]] · ['modelo', título, texto]
// En los textos, [palabras](/ruta/) es un link interno.

export const FECHA_GUIAS = '2026-12-21'

export const GUIAS_INDICE = {
  titulo: 'Guías de cobranza para pymes | cobranzapyme',
  h1: 'Guías para cobrar tus facturas a tiempo',
  descripcion: 'Guías prácticas para pymes argentinas: cómo cobrar facturas vencidas, modelos de mensaje para reclamar un pago y qué opción conviene según cada caso.',
}

export const GUIAS = [
  {
    slug: 'como-cobrar-facturas-vencidas',
    titulo: 'Cómo cobrar facturas vencidas: guía para pymes | cobranzapyme',
    h1: 'Cómo cobrar facturas vencidas sin perder al cliente',
    descripcion: 'Qué hacer antes y después del vencimiento para cobrar una factura impaga: recordatorios, cada cuánto insistir, qué responder y cuándo pasar a otra instancia.',
    resumen: 'Para cobrar una factura vencida sin dañar la relación, reclamala pronto, con un recordatorio cordial que diga número de factura, monto, vencimiento y cómo pagar. Después insistí con una frecuencia fija, combinando email, WhatsApp y llamada, y anotá cada respuesta. Si pasan semanas sin pago, decidí si ofrecés un plan, suspendés entregas o pasás a una instancia formal.',
    bloques: [
      ['h2', 'Antes del vencimiento: que nada frene el pago'],
      ['p', 'Muchas facturas se atrasan por motivos simples: la factura no le llegó a quien paga, faltan datos para cargarla o nadie la tiene presente. Resolver eso antes del vencimiento ahorra la mayoría de los reclamos.'],
      ['ul', [
        'Mandá la factura a la persona o al área que paga (en empresas grandes suele ser Cuentas a pagar o Proveedores), no solo a quien te compró.',
        'Incluí en la factura o en el email los datos para pagar: CBU o alias, razón social y CUIT.',
        'Preguntá si el cliente necesita algo para cargarla: orden de compra, remito o un número de proveedor.',
        'Si el monto es importante, mandá un recordatorio amable unos días antes de que venza.',
      ]],
      ['h2', 'Los primeros días después del vencimiento'],
      ['p', 'El primer reclamo conviene hacerlo pocos días después del vencimiento, cuando todavía puede tratarse de un olvido. Que sea corto, cordial y con todo lo necesario para pagar en el momento.'],
      ['ul', [
        'Número de factura, monto y fecha de vencimiento.',
        'La factura adjunta, para que no tengan que buscarla.',
        'Cómo pagar (CBU o alias) y a quién mandar el comprobante.',
        'Un tono que dé por hecho la buena fe: “capaz se te pasó”.',
      ]],
      ['p', 'Hay [modelos de email y WhatsApp](/guias/modelo-mensaje-reclamo-factura-vencida/) listos para copiar y adaptar.'],
      ['h2', 'Seguimiento con una frecuencia fija'],
      ['p', 'Muchas veces lo que atrasa una cobranza no es un cliente que se niega a pagar, sino un reclamo que nadie vuelve a hacer. Definí de antemano cada cuánto insistir y por qué canal, y cumplilo con cada factura.'],
      ['ol', [
        'Primera semana: uno o dos emails cordiales.',
        'Segunda semana: un WhatsApp corto, que muchas veces se lee antes que un email.',
        'Tercera semana: una llamada para saber qué pasa y conseguir una fecha concreta de pago.',
        'Después: un recordatorio por semana, más firme pero siempre respetuoso.',
      ]],
      ['p', 'Anotá cada contacto: qué mandaste, cuándo y qué te respondieron. Si cambia la persona que reclama, el historial evita empezar de cero.'],
      ['h2', 'Qué hacer según lo que responda el cliente'],
      ['ul', [
        '**“Ya pagué”**: pedí el comprobante y verificá el ingreso antes de cerrar la factura.',
        '**Promete una fecha**: anotala y mandá un recordatorio ese mismo día.',
        '**No le llegó la factura**: reenviala y preguntá a quién conviene mandar las próximas.',
        '**Tiene un reclamo** (mercadería, precio, una nota de crédito pendiente): resolvelo primero. Mientras haya una disputa abierta, insistir con el pago suele demorar más.',
        '**Te deriva a otra persona**: pedí su email o teléfono y seguí el reclamo con ella.',
        '**Pide pagar en cuotas**: decidí vos si lo aceptás, y dejalo por escrito con fechas y montos.',
      ]],
      ['h2', 'Si después de semanas sigue sin pagar'],
      ['p', 'Si pasaron uno o dos meses de reclamos sin respuesta ni pago, el seguimiento cordial ya hizo su parte. Es momento de decidir el próximo paso con toda la información a mano:'],
      ['ul', [
        'Ofrecer un plan de pagos por escrito.',
        'Suspender nuevas entregas o servicios hasta regularizar.',
        'Pasar a una instancia formal, como una intimación por carta documento, con un abogado o una agencia de cobranzas.',
      ]],
      ['p', 'Cada opción tiene costos distintos. En [esta comparación](/guias/agencia-de-cobranzas-o-seguimiento-propio/) están las diferencias entre hacerlo en casa, contratar una agencia, descontar la factura o tercerizar el seguimiento.'],
      ['h2', 'Cómo lo hacemos en cobranzapyme'],
      ['p', 'En cobranzapyme hacemos este seguimiento por vos, en nombre de tu empresa, durante 60 días: emails los primeros días, WhatsApp los días 7 y 14, una llamada el día 20 y, del día 31 al 60, un recordatorio por semana y una segunda llamada cerca del día 45. Tu cliente te paga directo a vos y pagás el 2,5% solo de lo que se cobra, sin abono. Si una factura no se cobra, vuelve a tu empresa con todo el historial.'],
    ],
  },
  {
    slug: 'modelo-mensaje-reclamo-factura-vencida',
    titulo: 'Modelos de mensaje para reclamar una factura vencida | cobranzapyme',
    h1: 'Modelos de mensaje para reclamar una factura vencida',
    descripcion: 'Textos listos para copiar: recordatorio antes del vencimiento, primer reclamo por email, WhatsApp, guion de llamada y un recordatorio más firme, todos con tono cordial.',
    resumen: 'Un buen mensaje de reclamo es corto, cordial y trae todo lo necesario para pagar en el momento: número de factura, monto, vencimiento, datos de pago y la factura adjunta. Acá tenés modelos para cada etapa, desde el aviso previo al vencimiento hasta un recordatorio más firme. Reemplazá lo que está entre corchetes.',
    bloques: [
      ['h2', 'Antes de que venza'],
      ['modelo', 'Email: recordatorio previo', `Asunto: Factura [número] vence el [fecha]

Hola, [nombre]:

Te recuerdo que la factura [número] por $[monto] vence el [fecha]. Te la adjunto por si la necesitás.

Podés pagarla por transferencia a [CBU o alias] ([razón social], CUIT [número]). Si ya está programada, no hace falta que respondas.

Gracias,
[tu nombre]
[empresa]`],
      ['h2', 'Primer reclamo, pocos días después del vencimiento'],
      ['modelo', 'Email: primer reclamo', `Asunto: Factura [número] vencida el [fecha]

Hola, [nombre]:

¿Cómo estás? Te escribo porque no nos figura el pago de la factura [número] por $[monto], que venció el [fecha]. Capaz se pasó: te la adjunto de nuevo.

Los datos para transferir son [CBU o alias] ([razón social], CUIT [número]). Si ya la pagaste, ¿me mandás el comprobante así la damos por cancelada?

Gracias,
[tu nombre]
[empresa]`],
      ['h2', 'Por WhatsApp'],
      ['p', 'Por WhatsApp, todavía más corto. Si es el primer mensaje por ese canal, presentate.'],
      ['modelo', 'WhatsApp', `Hola [nombre], soy [tu nombre] de [empresa]. Te escribo por la factura [número] de $[monto], que venció el [fecha]. ¿Me confirmás para cuándo la tienen programada? Te paso de nuevo los datos: [CBU o alias]. ¡Gracias!`],
      ['h2', 'Guion para la llamada'],
      ['modelo', 'Llamada', `1. Saludá y presentate: “Hola, [nombre], te habla [tu nombre] de [empresa]”.
2. Decí el motivo en una frase: “Te llamo por la factura [número] de $[monto], que venció el [fecha]”.
3. Preguntá, sin suponer: “¿Les llegó bien? ¿Hay algo que les esté frenando el pago?”.
4. Si hay un problema, anotalo y comprometete a resolverlo.
5. Cerrá con una fecha: “¿Para qué día la puedo esperar?”. Después mandá un mensaje confirmando lo que acordaron.`],
      ['h2', 'Si pasaron varias semanas'],
      ['p', 'Más firme no quiere decir agresivo. Sin amenazas ni exageraciones: hechos, un pedido concreto y una fecha.'],
      ['modelo', 'Email: recordatorio firme', `Asunto: Factura [número] pendiente desde el [fecha]

Hola, [nombre]:

La factura [número] por $[monto] sigue impaga desde el [fecha], a pesar de los recordatorios anteriores. Necesitamos regularizarla.

¿Podés confirmarme una fecha de pago antes del [fecha límite]? Si hay algún problema con la factura o preferís acordar un plan de pagos, contame y lo vemos.

Gracias,
[tu nombre]
[empresa]`],
      ['h2', 'Consejos para que el mensaje funcione'],
      ['ul', [
        'Escribile a quien paga, no solo a quien compró.',
        'Siempre el número de factura, el monto y la fecha: así lo pueden buscar en su sistema.',
        'Adjuntá la factura en cada email.',
        'Un mensaje, un pedido: que pague o que te diga cuándo.',
        'Mandalo en horario laboral y en días hábiles.',
        'Si te responden con una fecha, anotala y escribí ese día.',
      ]],
      ['p', 'Para el proceso completo, de antes del vencimiento hasta qué hacer si no paga, mirá la guía [cómo cobrar facturas vencidas](/guias/como-cobrar-facturas-vencidas/). Si preferís no ocuparte vos, en cobranzapyme mandamos estos mensajes por vos durante 60 días, en nombre de tu empresa, y cobramos el 2,5% solo de lo que se cobra.'],
    ],
  },
  {
    slug: 'agencia-de-cobranzas-o-seguimiento-propio',
    titulo: 'Agencia de cobranzas o seguimiento: qué le conviene a una pyme | cobranzapyme',
    h1: 'Agencia de cobranzas, descuento de facturas o seguimiento: qué conviene',
    descripcion: 'Las opciones de una pyme argentina para cobrar sus facturas: reclamar en casa, tercerizar el seguimiento, descontar o vender la factura, o contratar una agencia o un abogado.',
    resumen: 'Depende de en qué etapa esté la factura. Si recién venció, alcanza con un seguimiento ordenado, hecho en casa o tercerizado. Si necesitás la plata antes, existe el descuento o la venta de la factura, que tiene costo financiero. Si la deuda ya tiene meses y el cliente no responde, corresponde una agencia de cobranzas o un abogado.',
    bloques: [
      ['h2', 'Las cuatro opciones'],
      ['ul', [
        '**Reclamar en casa**: alguien de tu equipo manda los recordatorios y llama. No tiene costo extra, pero exige tiempo y constancia, y es lo primero que se deja para después cuando hay otras urgencias.',
        '**Tercerizar el seguimiento**: un servicio externo hace los recordatorios en nombre de tu empresa desde los primeros días después del vencimiento. Es lo que hacemos en cobranzapyme.',
        '**Descontar o vender la factura**: un banco o una financiera te adelanta el dinero a cambio de intereses y comisiones. Sirve si necesitás liquidez ya, pero no resuelve que el cliente pague tarde.',
        '**Agencia de cobranzas o abogado**: para deudas en mora avanzada. Pueden incluir negociación, intimaciones formales y, si hace falta, la vía judicial. Es una instancia más dura, que suele tensar la relación con el cliente.',
      ]],
      ['h2', 'Cuál conviene según la situación'],
      ['ul', [
        '**La factura venció hace pocos días o semanas**: seguimiento cordial, en casa o tercerizado. Muchos de estos atrasos son olvidos, facturas que no llegaron o pagos que nadie programó.',
        '**Necesitás el dinero antes de que el cliente pague**: descuento o venta de la factura, comparando la tasa y las comisiones de cada opción.',
        '**Pasaron meses, el cliente no responde o niega la deuda**: agencia de cobranzas o abogado.',
        '**No tenés tiempo ni personal para reclamar**: tercerizar el seguimiento, para que nadie tenga que acordarse.',
      ]],
      ['h2', 'Preguntas para elegir un servicio'],
      ['ul', [
        '¿Cuánto cuesta y sobre qué se calcula? ¿Hay abono mensual, costo de alta o permanencia?',
        '¿La plata pasa por el servicio o el cliente te paga directo a vos?',
        '¿Por qué canales reclaman (email, WhatsApp, llamada) y con qué frecuencia?',
        '¿Hablan en nombre de tu empresa? ¿Qué tono usan?',
        '¿Qué pasa con la factura si no se cobra?',
        '¿Qué vas a ver vos: un historial de cada mensaje y cada respuesta?',
      ]],
      ['h2', 'Dónde encaja cobranzapyme'],
      ['p', 'cobranzapyme es el paso anterior a una agencia de cobranzas: hacemos el seguimiento cordial de tus facturas, vencidas o por vencer, en nombre de tu empresa, durante 60 días, por email, WhatsApp y llamada. No hacemos intimaciones ni juicios. Tu cliente te paga directo a vos y pagás el 2,5% solo de lo que se cobra, sin abono, sin costo de alta y sin permanencia. Si una factura no se cobra, vuelve a tu empresa con todo el historial para que decidas el próximo paso.'],
      ['p', 'Si preferís hacerlo en casa, empezá por la guía [cómo cobrar facturas vencidas](/guias/como-cobrar-facturas-vencidas/) y los [modelos de mensaje para reclamar](/guias/modelo-mensaje-reclamo-factura-vencida/).'],
    ],
  },
]

export const guiaPorSlug = (slug) => GUIAS.find((g) => g.slug === slug)

// Texto plano (para llms-full.txt): sin asteriscos y con los links internos como URL completa
export function textoPlano(t, site) {
  return t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(\/([^)]*)\)/g, (_, a, ruta) => `${a} (${site}${ruta})`)
}

export function guiaEnTexto(g, site) {
  const out = [`# ${g.h1}`, '', `URL: ${site}guias/${g.slug}/`, '', textoPlano(g.resumen, site)]
  for (const b of g.bloques) {
    out.push('')
    if (b[0] === 'h2') out.push(`## ${b[1]}`)
    else if (b[0] === 'p') out.push(textoPlano(b[1], site))
    else if (b[0] === 'ul') out.push(b[1].map((x) => `- ${textoPlano(x, site)}`).join('\n'))
    else if (b[0] === 'ol') out.push(b[1].map((x, i) => `${i + 1}. ${textoPlano(x, site)}`).join('\n'))
    else if (b[0] === 'modelo') out.push(`### ${b[1]}\n\n${b[2]}`)
  }
  return out.join('\n')
}
