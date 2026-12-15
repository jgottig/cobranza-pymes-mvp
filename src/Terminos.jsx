import React from 'react'
import { DIAS_AVISO_BAJA, DIAS_INICIO, PCT, VENTANA_DIAS, textoInicio } from './data.js'

// Términos y Condiciones completos. Borrador: lo tiene que revisar un abogado antes de usarse.
// Los datos entre corchetes se completan cuando exista la sociedad.

const DIAS_PAGO = 10
const DIAS_SUSPENSION = 10
const DIAS_CAMBIOS = 30

export default function Terminos() {
  const secciones = [
    ['Quiénes somos y a quién va dirigido', [
      <>Estos Términos y Condiciones (los “Términos”) regulan el servicio de seguimiento de cobranzas que presta <b>[Razón social del prestador]</b>, CUIT <b>[a completar]</b>, inscripto en el Monotributo, con domicilio en <b>[a completar]</b> (“nosotros” o el “Prestador”), a través de cobranzapyme (el “Servicio”).</>,
      <>El Servicio es para empresas, comercios y profesionales que lo usan en su actividad económica (“vos” o el “Cliente”). No está pensado para consumidores finales. Al crear tu cuenta confirmás que lo contratás para tu actividad y que la persona que lo acepta tiene facultades para obligar a tu empresa.</>,
      <>Llamamos “Deudor” a cada cliente tuyo que tiene facturas que nos pasás para hacer el seguimiento.</>,
    ]],
    ['Cómo se aceptan', [
      <>Aceptás estos Términos al marcar la casilla de aceptación y tocar “Acepto y empiezo” al crear tu cuenta. Esa aceptación electrónica tiene el mismo valor que una firma en papel entre las partes.</>,
      <>El resumen de condiciones que ves en el alta forma parte de estos Términos. Si algo del resumen y de estos Términos no coincide, vale lo que sea más favorable para vos.</>,
      <>Podés guardar o imprimir esta página cuando quieras.</>,
    ]],
    ['Qué hacemos', [
      <>Hacemos el seguimiento de las facturas que nos pasás, vencidas o por vencer, en nombre de tu empresa y con tono cordial, durante un ciclo de {VENTANA_DIAS} días corridos desde nuestro primer mensaje sobre cada factura. Empezamos a reclamar cada factura {textoInicio(DIAS_INICIO)} (o en el plazo que elijas en tu tablero).</>,
      <>El ciclo tiene dos tramos. Del día 1 al 30: emails los primeros días, WhatsApp los días 7 y 14 y una llamada el día 20. Del día 31 al 60: un recordatorio por semana, más firme pero igual de cordial, y una segunda llamada cerca del día 45.</>,
      <>Nosotros definimos el texto, el canal y el horario de cada mensaje dentro de esa secuencia. Podés pedirnos ver los modelos de mensaje y sugerir cambios, y los aplicamos si son razonables y respetan la cláusula 7.</>,
      <>No somos un estudio jurídico ni una agencia de cobranza de deudores en mora: no hacemos intimaciones formales, no iniciamos acciones judiciales y no damos asesoramiento legal ni contable. Si una factura no se cobra dentro del ciclo, dejamos de reclamarla y vuelve a tu empresa con todo el historial de mensajes: decidís vos el próximo paso.</>,
      <>Nuestra obligación es de medios: hacemos los contactos con diligencia, pero no garantizamos que tus clientes paguen, ni un porcentaje de cobro ni un plazo.</>,
    ]],
    ['Nos autorizás a contactar a tus clientes en tu nombre', [
      <>Nos autorizás a contactar a tus Deudores en nombre de tu empresa por email, WhatsApp y teléfono, desde nuestras propias direcciones y números, para gestionar el cobro de las facturas que nos pasás. En cada mensaje nombramos a tu empresa.</>,
      <>Esta autorización es solo para recordar el pago, enviar la factura, recibir avisos de pago o comprobantes y registrar promesas de pago. No nos autoriza a cobrar, a recibir dinero, a otorgar quitas, planes de pago ni prórrogas, ni a reconocer reclamos en tu nombre. Si un Deudor nos propone algo de eso, te lo pasamos para que decidas vos.</>,
      <>Podés limitar o revocar la autorización para un Deudor o una factura desde tu tablero o por email. La revocación no cambia lo que dice la cláusula 8 sobre facturas ya reclamadas.</>,
    ]],
    ['La plata va directo a vos', [
      <>Tus Deudores te pagan a vos, a tus cuentas, como siempre. Nunca recibimos, retenemos ni manejamos ese dinero. Si por error un Deudor nos transfiere algo, te lo devolvemos dentro de los 5 días hábiles de enterarnos, sin descuentos.</>,
    ]],
    ['Lo que nos garantizás', [
      <>Que las facturas que nos pasás son reales, están emitidas conforme a la ley, el monto es el que corresponde y el Deudor efectivamente te lo debe.</>,
      <>Que no las cediste ni las vendiste a un banco, una financiera o un fideicomiso (por ejemplo, por factoring o descuento), y que no están en juicio, en mediación ni reclamadas por otra agencia. Si eso cambia, nos avisás y la sacás de la lista.</>,
      <>Que tenés derecho a compartirnos los datos de contacto de tus Deudores y a que los usemos para este fin, conforme a la Ley 25.326 de Protección de Datos Personales.</>,
      <>Que los emails y teléfonos de tus Deudores son los que ellos te dieron en su relación comercial con vos (por ejemplo, el contacto de pagos o de administración), y no datos de terceros.</>,
      <>Que los datos que cargás (montos, fechas, emails, teléfonos) son correctos y los mantenés actualizados.</>,
      <>Si algo de esto no es cierto y por eso un Deudor o un tercero nos reclama, vos te hacés cargo de ese reclamo y de los gastos razonables que nos genere, incluidos honorarios de abogados.</>,
    ]],
    ['Cómo tratamos a tus clientes', [
      <>Contactamos a tus Deudores con trato digno y respetuoso: sin amenazas, sin mensajes que puedan avergonzarlos o intimidarlos y sin nada que tenga apariencia de reclamo judicial (no usamos sellos, formatos ni términos de expedientes, ni mencionamos embargos o juicios).</>,
      <>En cada mensaje decimos en nombre de qué empresa escribimos y que lo hacemos como su servicio de seguimiento de cobranzas, e indicamos la factura, el monto, el vencimiento y cómo pagarle a tu empresa.</>,
      <>Solo usamos los datos de contacto que nos pasás para cada Deudor. No hablamos de la deuda con terceros (familiares, vecinos, empleadores u otras empresas) y no publicamos ni difundimos listas de deudores.</>,
      <>Solo escribimos o llamamos de lunes a viernes de 9 a 20 h, nunca en feriados nacionales, salvo que el Deudor nos pida otro horario. No repetimos mensajes ni llamadas el mismo día para presionar. Si un Deudor nos pide no ser contactado por un canal, dejamos de usarlo y te avisamos.</>,
      <>Si un Deudor discute una factura, pausamos el reclamo de esa factura y te lo informamos para que lo resuelvas vos.</>,
    ]],
    ['Nuestra comisión', [
      <>Nos pagás el <b>{PCT} (+ IVA si corresponde) solo sobre lo que se recupere</b>: el {PCT} de cada importe que tu Deudor pague, total o parcialmente, dentro de los {VENTANA_DIAS} días corridos desde nuestro primer mensaje sobre esa factura. Si no se paga en ese plazo, no nos debés nada por ella.</>,
      <>Cuenta como pago cualquier forma de cancelación de la factura dentro de ese plazo: transferencia, cheque, efectivo, compensación, pago en especie o un plan de pago acordado con el Deudor (en ese caso, por cada cuota que se pague dentro del plazo). Si aceptás una quita, la comisión se calcula sobre lo que efectivamente cobres.</>,
      <>Si después de nuestro primer mensaje sacás una factura de la gestión o revocás la autorización, y esa factura se paga dentro de los {VENTANA_DIAS} días desde ese primer mensaje, la comisión se aplica igual.</>,
      <>No hay abono mensual, costo de alta ni permanencia mínima.</>,
      <>Hoy estamos inscriptos en el Monotributo: te emitimos factura C y no sumamos IVA a la comisión. Si pasamos a ser responsables inscriptos en IVA, desde ese momento el IVA se suma al {PCT} y se detalla en nuestra factura. Te avisamos ese cambio por email con al menos 30 días de anticipación.</>,
    ]],
    ['Lista de facturas y control (auditoría)', [
      <>Subís a tu tablero la lista de facturas abiertas que tenés en tu sistema, vencidas o por vencer. Te recomendamos hacerlo una vez por semana (por ejemplo, los lunes), pero podés subirla todas las veces que necesites. Cada factura que aparece por primera vez entra sola al ciclo. Cada lista nueva la comparamos con la anterior: si una factura que estábamos reclamando ya no figura, dejamos de reclamarla y la consideramos pagada.</>,
      <>También podés confirmar un pago en cualquier momento desde tu tablero, por ejemplo cuando un Deudor te avisa que pagó o manda un comprobante. En ese caso dejamos de reclamar esa factura en el momento.</>,
      <>Una vez por mes, antes de facturarte, te mandamos por email el detalle de esas facturas. Tenés <b>{DIAS_AVISO_BAJA} días hábiles</b> desde que lo recibís para avisarnos si alguna salió de la lista por otro motivo (por ejemplo, la anulaste o hiciste una nota de crédito), con el comprobante. Esas facturas no se cobran.</>,
      <>Si no nos avisás en ese plazo, el detalle se toma como aceptado y facturamos la comisión. Después de ese plazo solo revisamos un caso si nos mandás una nota de crédito o una anulación emitida antes de que la factura saliera de la lista; si corresponde, te acreditamos la comisión en la factura siguiente.</>,
      <>Si pasan dos semanas sin una lista nueva, te la pedimos por email. Si pasan {DIAS_AVISO_BAJA} días hábiles sin respuesta, tomamos como pagadas las facturas cuyo Deudor nos haya informado el pago o enviado un comprobante, y pausamos el resto hasta tener la lista.</>,
      <>También podemos pedirte, con un aviso razonable, el comprobante de pago o el estado de cuenta de las facturas que gestionamos. Si una factura se cobró dentro del plazo y no figuraba como pagada, la comisión se aplica igual.</>,
    ]],
    ['Facturación y pago', [
      <>Te facturamos una vez por mes, con el detalle de cada factura cobrada. Pagás por transferencia dentro de los <b>{DIAS_PAGO} días corridos</b> desde que recibís nuestra factura.</>,
      <>Si no pagás a tiempo, el importe adeudado genera un interés igual a la tasa activa del Banco de la Nación Argentina para operaciones de descuento de documentos a 30 días, desde el vencimiento hasta el pago. La mora es automática, sin necesidad de intimación.</>,
      <>Si la deuda sigue impaga {DIAS_SUSPENSION} días después de que te avisemos por email, podemos suspender el Servicio (dejar de mandar mensajes) hasta que pagues. Durante la suspensión la comisión sigue valiendo para las facturas ya reclamadas.</>,
      <>Si no estás de acuerdo con una factura nuestra, avisanos por email antes de su vencimiento. Pagás la parte que no discutís y resolvemos el resto de buena fe.</>,
    ]],
    ['Tus datos y los de tus clientes', [
      <>Vos sos el responsable de la base de datos de tus Deudores. Nosotros tratamos esos datos por cuenta tuya, solo para prestar el Servicio, conforme al artículo 25 de la Ley 25.326.</>,
      <>Como responsable, te corresponde informar a tus Deudores que usás sus datos para gestionar el cobro y atender sus pedidos de acceso, rectificación o supresión. Si un Deudor nos hace uno de esos pedidos a nosotros, te lo pasamos dentro de los 5 días hábiles y te ayudamos a responderlo.</>,
      <>No informamos deudas a bases de antecedentes financieros ni a la Central de Deudores del Banco Central.</>,
      <>Aplicamos medidas de seguridad razonables, no vendemos ni compartimos los datos con terceros, salvo con los proveedores que necesitamos para enviar mensajes (email, WhatsApp, telefonía, alojamiento), que tienen obligaciones de confidencialidad.</>,
      <>Cuando te das de baja, borramos los datos de tus Deudores dentro de los 30 días, salvo lo que la ley nos obligue a guardar o lo que necesitemos para facturar comisiones pendientes o para defendernos ante un reclamo.</>,
      <>La Agencia de Acceso a la Información Pública, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.</>,
      <>Podemos usar información agregada y anonimizada (por ejemplo, tasas de cobro por rubro), que no permite identificarte ni identificar a tus Deudores, para mejorar el Servicio.</>,
    ]],
    ['Registro de contactos', [
      <>Guardamos un registro de cada contacto con tus Deudores (fecha, canal, mensaje y respuesta). Podés pedirlo por factura mientras tengas la cuenta. Ese registro sirve como constancia de las gestiones realizadas y para calcular la comisión.</>,
    ]],
    ['Confidencialidad', [
      <>Lo que nos pasás (facturas, montos, clientes, condiciones comerciales) es confidencial. No lo usamos para otra cosa ni lo mostramos a terceros, salvo que la ley o un juez lo exijan.</>,
      <>Las condiciones comerciales que te ofrecemos también son confidenciales.</>,
    ]],
    ['Límite de responsabilidad', [
      <>Respondemos por los daños que te causemos por no cumplir estos Términos. Nuestra responsabilidad total por todos los reclamos vinculados al Servicio se limita al total de comisiones que nos pagaste en los 12 meses anteriores al hecho que origina el reclamo.</>,
      <>No respondemos por el lucro cesante, por las facturas que tus Deudores no paguen, ni por fallas de servicios de terceros que no controlamos (proveedores de email, WhatsApp, telefonía o internet), ni por caso fortuito o fuerza mayor.</>,
      <>Estos límites no se aplican si el daño se debe a dolo o culpa grave de nuestra parte, ni a los casos en que la ley no permite limitar la responsabilidad.</>,
    ]],
    ['Plataforma y contenidos', [
      <>La plataforma, el tablero, los modelos de mensajes y la marca son nuestros. Te damos una licencia para usarlos mientras tengas la cuenta, solo para tu empresa. No podés copiarlos, revenderlos ni usarlos para armar un servicio que compita con el nuestro.</>,
      <>Podemos hacer mantenimiento o cambios en la plataforma. Si una interrupción programada afecta el envío de mensajes, te avisamos con anticipación.</>,
    ]],
    ['Duración y baja', [
      <>El contrato dura por tiempo indeterminado. Te das de baja cuando quieras, sin costo y sin permanencia, avisándonos por email. Dejamos de mandar mensajes ese mismo día hábil.</>,
      <>Nosotros podemos terminar el contrato con un aviso de 30 días. También podemos terminarlo de inmediato, avisándote por email, si no pagás después de la suspensión, si nos diste datos falsos, si nos pasás facturas que no son reales o están cedidas, o si usás el Servicio para algo ilegal.</>,
      <>Después de la baja, la comisión sigue valiendo para las facturas que se paguen dentro de los {VENTANA_DIAS} días desde mensajes que ya enviamos, y el control de la cláusula 9 se hace una última vez sobre esas facturas.</>,
    ]],
    ['Cambios en estos Términos', [
      <>Podemos cambiar estos Términos avisándote por email con al menos {DIAS_CAMBIOS} días de anticipación. Si no estás de acuerdo, podés darte de baja antes de que el cambio entre en vigencia, sin costo.</>,
      <>Los cambios no se aplican a las facturas que ya estábamos reclamando, salvo que sean a tu favor.</>,
    ]],
    ['Avisos', [
      <>Todos los avisos entre nosotros se hacen por email. Los nuestros los mandamos al email de trabajo y para notificaciones de pago que cargaste en tu cuenta, y se consideran recibidos el día hábil siguiente a su envío. Mantené ese email actualizado. Los tuyos nos los mandás a <b>juli@cobranzapyme.com.ar</b>.</>,
    ]],
    ['Cesión', [
      <>No podés ceder este contrato sin nuestro acuerdo por escrito. Vos ya aceptás que podamos cederlo a una sociedad que continúe el Servicio, avisándote por email; en ese caso podés darte de baja sin costo.</>,
    ]],
    ['Medición del sitio web', [
      <>Para mejorar el sitio usamos Microsoft Clarity, un servicio de Microsoft que registra cómo se usa cobranzapyme.com.ar: páginas visitadas, clics, desplazamiento, tipo de dispositivo y navegador, ubicación aproximada y grabaciones de la sesión. Para eso usa cookies.</>,
      <>No grabamos lo que escribís en formularios ni los datos de tu cuenta, de tus facturas o de tus clientes: esas partes del sitio se ocultan antes de enviarse a Clarity. Lo que leés en el simulador con tu Excel tampoco se graba.</>,
      <>Si llegás desde un link que te mandamos con el nombre de tu empresa (por ejemplo, terminado en ?empresa=…), la visita queda asociada a ese nombre para saber que recibiste nuestro mensaje y qué partes del sitio te interesaron.</>,
      <>Microsoft trata estos datos según su propia política de privacidad y puede guardarlos fuera de la Argentina. Podés evitar la medición bloqueando las cookies del sitio en tu navegador. Para pedir información sobre los datos de tu visita o su supresión, escribinos a <b>juli@cobranzapyme.com.ar</b>.</>,
    ]],
    ['Ley y jurisdicción', [
      <>Estos Términos se rigen por las leyes de la República Argentina. Ante cualquier diferencia, primero intentamos resolverla de buena fe por email durante 15 días. Si no se resuelve, las partes se someten a los tribunales ordinarios de <b>[ciudad a definir]</b>.</>,
      <>Si alguna cláusula se declara inválida, el resto sigue vigente.</>,
    ]],
  ]

  return (
    <section className="sec alta terminos" id="terminos">
      <div className="ancho angosto">
      <h1 className="titulo">Términos y Condiciones</h1>
      <p className="borrador">Borrador – pendiente de revisión legal</p>
      <p className="sub">Versión completa de las condiciones que aceptás al crear tu cuenta. Los datos entre corchetes se completan antes del lanzamiento.</p>
      <nav className="indice" aria-label="Índice">
        <ol>
          {secciones.map(([t], i) => <li key={t}><a href={`#tyc-${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`tyc-${i + 1}`)?.scrollIntoView() }}>{t}</a></li>)}
        </ol>
      </nav>
      <div className="condiciones">
        {secciones.map(([t, ps], i) => (
          <section key={t} id={`tyc-${i + 1}`}>
            <h4>{i + 1}. {t}</h4>
            {ps.map((p, j) => <p key={j}>{p}</p>)}
          </section>
        ))}
      </div>
      <p className="chico fin-tyc">Última actualización: borrador del 15/12/2026.</p>
      </div>
    </section>
  )
}
