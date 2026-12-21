// Datos para buscadores (SEO) y asistentes de IA (GEO).
// Para pasar a otro dominio, cambiá SITE_URL acá (con la barra final) o compilá con la variable SITE_URL.
// Sin import.meta ni dependencias: lo usan también vite.config.js y scripts/prerender.mjs (Node).

export const SITE_URL = 'https://cobranzapyme.com.ar/'

// Link de la página de reservas para la reunión de 15 minutos (por ejemplo, Google Calendar).
// Mientras esté vacío, todos los botones de "Agendá 15 minutos" llevan a la sección #agenda de la portada.
// Microsoft Clarity (medición del sitio). El ID es público: va en el HTML de cada página.
export const CLARITY_ID = 'ztkt1tqhiq'
export const DOMINIO = 'cobranzapyme.com.ar'
export const EMAIL = 'juli@cobranzapyme.com.ar'

// IndexNow (Bing, Yandex y otros): clave pública que se publica como /<clave>.txt.
// Después de cada publicación, GitHub Actions les avisa a los buscadores qué URLs hay.
export const INDEXNOW_KEY = '6c9f1fc66398d3d7787f270f1dfb7f91'

export const AGENDA_URL = 'https://calendar.app.google/yftGpeVTiAQd21SNA'
export const linkAgenda = AGENDA_URL
  ? { href: AGENDA_URL, target: '_blank', rel: 'noopener noreferrer' }
  : { href: '#agenda' }
export const NOMBRE = 'cobranzapyme'

export const TITULO = 'Cobranza de facturas vencidas para pymes en Argentina | cobranzapyme'
export const DESCRIPCION =
  'Reclamamos tus facturas vencidas por email, WhatsApp y llamada, en nombre de tu empresa y con tono cordial. Pagás solo el 2,5% de lo que se cobra, sin abono.'

export const TITULO_TYC = 'Términos y Condiciones | cobranzapyme'
export const DESCRIPCION_TYC =
  'Condiciones del servicio de cobranzapyme: qué hacemos, la comisión del 2,5% sobre lo recuperado, ciclo de 60 días, carga de tu lista de facturas, datos y baja.'

// Títulos de pestaña de las otras vistas
export const TITULOS = {
  inicio: TITULO,
  terminos: TITULO_TYC,
  alta: 'Creá tu cuenta | cobranzapyme',
  panel: 'Panel de clientes | cobranzapyme',
}

// Preguntas frecuentes: se muestran en la página y van igual en los datos estructurados (FAQPage) y en llms.txt
export const FAQ = [
  ['¿Qué hace cobranzapyme?',
    'Hacemos el seguimiento de las facturas impagas de tu pyme en nombre de tu empresa, durante 60 días. Del día 1 al 30: emails cordiales los primeros días, WhatsApp los días 7 y 14 y una llamada el día 20. Del día 31 al 60: un recordatorio por semana y una segunda llamada cerca del día 45. Vos ves todo en un tablero.'],
  ['¿Cuánto cuesta?',
    'El 2,5% de lo que tu cliente pague dentro de los 60 días desde nuestro primer mensaje sobre esa factura. No hay abono mensual, costo de alta ni permanencia. Si no se cobra, no pagás nada. Hoy no sumamos IVA.'],
  ['¿La plata pasa por ustedes?',
    'No. Tu cliente te paga directo a tu cuenta, como siempre. Nosotros solo hacemos el reclamo.'],
  ['¿Cómo cobro una factura vencida sin perder al cliente?',
    'Reclamala pocos días después del vencimiento con un mensaje cordial que diga número de factura, monto, vencimiento y cómo pagar, y seguí con una frecuencia fija por email, WhatsApp y llamada, anotando cada respuesta. Nosotros hacemos ese seguimiento por vos, en nombre de tu empresa. Si preferís hacerlo vos, en nuestras guías hay un paso a paso y modelos de mensaje.'],
  ['¿Qué necesito para empezar?',
    'Coordinamos una reunión de 15 minutos por videollamada. Solo necesitás tu lista de facturas en Excel o CSV, con una fila por factura: cliente, email, teléfono, monto, número de factura y vencimiento.'],
  ['¿Tengo que instalar un programa o conectar mi sistema?',
    'No. Subís tu lista de facturas en Excel o CSV, exportada desde el sistema que ya usás, y ves todo en tu tablero.'],
  ['¿Puedo subir facturas que todavía no vencieron?',
    'Sí. Empezamos a reclamar cada factura la cantidad de días después del vencimiento que elijas (3 días si no elegís otra cosa), y lo podés cambiar desde tu tablero.'],
  ['¿Cada cuánto subo mis facturas?',
    'Te recomendamos subir tu lista de facturas abiertas una vez por semana, por ejemplo los lunes, pero podés subirla todas las veces que necesites. Cada vez subís la lista completa que tenés en tu sistema, en Excel o CSV. Las facturas nuevas entran solas al ciclo y las que ya no figuran en la última lista las tomamos como pagadas y dejamos de reclamarlas. También podés confirmar un pago desde tu tablero cuando quieras.'],
  ['¿Qué pasa si una factura no se cobra en 60 días?',
    'Dejamos de reclamarla y vuelve a tu empresa con todo el historial de mensajes, para que decidas el próximo paso. Por esa factura no nos pagás nada.'],
  ['¿Son una agencia de cobranza de deudores en mora?',
    'No. Somos el paso anterior: recordatorios cordiales en nombre de tu empresa desde los primeros días después del vencimiento y durante 60 días, para que la factura no tenga que pasar a una agencia ni a la vía legal. No hacemos intimaciones ni juicios.'],
  ['¿En qué se diferencia de descontar o vender facturas en un banco?',
    'Al descontar o vender una factura cobrás antes, pero pagás intereses y comisiones sobre el total. Con nosotros la factura sigue siendo tuya y pagás solo el 2,5% de lo que efectivamente se cobra.'],
  ['¿Dónde trabajan?',
    'En toda la Argentina, con pymes, comercios y profesionales que le venden a otras empresas.'],
]
