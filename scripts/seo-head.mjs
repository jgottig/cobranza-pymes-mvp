// Arma el <head> de SEO/GEO y los archivos para buscadores (robots, sitemap, llms.txt).
// Lo usan vite.config.js (página de inicio) y scripts/prerender.mjs (página de términos).
import { CLARITY_ID, DOMINIO, SITE_URL, NOMBRE, TITULO, DESCRIPCION, TITULO_TYC, DESCRIPCION_TYC, FAQ, AGENDA_URL } from '../src/seo.js'

export const SITE = (process.env.SITE_URL || SITE_URL).replace(/\/?$/, '/')
const URL_TYC = SITE + 'terminos/'
const IMAGEN = SITE + 'og.png'
const ALT_IMAGEN = 'cobranzapyme: gestionamos el cobro de tus facturas vencidas. Pagás 2,5% solo si cobrás.'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

const ARGENTINA = { '@type': 'Country', name: 'Argentina' }
const ORG = {
  '@type': 'Organization', '@id': SITE + '#org', name: NOMBRE, url: SITE, logo: SITE + 'icono-512.png',
  description: 'Seguimiento cordial de facturas impagas para pymes argentinas, por email, WhatsApp y llamada, en nombre de cada empresa.',
  areaServed: ARGENTINA,
}
const WEB = { '@type': 'WebSite', '@id': SITE + '#web', url: SITE, name: NOMBRE, inLanguage: 'es-AR', publisher: { '@id': SITE + '#org' } }

function grafo(pagina) {
  if (pagina === 'terminos') {
    return [ORG, WEB,
      { '@type': 'WebPage', '@id': URL_TYC, url: URL_TYC, name: TITULO_TYC, description: DESCRIPCION_TYC, inLanguage: 'es-AR', isPartOf: { '@id': SITE + '#web' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Términos y Condiciones', item: URL_TYC },
      ] },
    ]
  }
  return [ORG, WEB,
    { '@type': 'WebPage', '@id': SITE + '#inicio', url: SITE, name: TITULO, description: DESCRIPCION, inLanguage: 'es-AR', isPartOf: { '@id': SITE + '#web' }, about: { '@id': SITE + '#servicio' } },
    { '@type': 'Service', '@id': SITE + '#servicio', name: 'Gestión de cobranza de facturas para pymes',
      serviceType: 'Recordatorios de cobro de facturas por email, WhatsApp y llamada',
      description: 'Hacemos el seguimiento de las facturas vencidas o por vencer de tu pyme, en nombre de tu empresa y con tono cordial: durante 60 días. Del día 1 al 30, emails los primeros días, WhatsApp los días 7 y 14 y una llamada el día 20; del día 31 al 60, un recordatorio por semana y una segunda llamada cerca del día 45. Tu cliente te paga directo a vos.',
      provider: { '@id': SITE + '#org' }, areaServed: ARGENTINA, availableLanguage: 'es',
      audience: { '@type': 'BusinessAudience', audienceType: 'Pymes, comercios y profesionales que le venden a otras empresas' },
      offers: { '@type': 'Offer', url: AGENDA_URL || SITE + '#agenda', priceCurrency: 'ARS',
        description: 'Sin abono mensual, sin costo de alta y sin permanencia. Comisión del 2,5% solo sobre lo que se cobra.',
        priceSpecification: { '@type': 'PriceSpecification', name: 'Comisión por éxito',
          description: '2,5% de cada importe que el cliente pague dentro de los 60 días desde el primer mensaje sobre esa factura. Hoy sin IVA adicional.' } } },
    { '@type': 'FAQPage', '@id': SITE + '#preguntas', mainEntity: FAQ.map(([p, r]) => ({ '@type': 'Question', name: p, acceptedAnswer: { '@type': 'Answer', text: r } })) },
  ]
}

// <head> completo de una página: 'inicio' o 'terminos'
export function cabeza(pagina = 'inicio') {
  const tyc = pagina === 'terminos'
  const url = tyc ? URL_TYC : SITE
  const titulo = tyc ? TITULO_TYC : TITULO
  const desc = tyc ? DESCRIPCION_TYC : DESCRIPCION
  const raiz = tyc ? '../' : './'
  return `<!--seo:inicio-->
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="es-AR" href="${url}" />
    <link rel="alternate" hreflang="x-default" href="${url}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="theme-color" content="#2337ff" />
    <meta name="geo.region" content="AR" />
    <meta name="geo.placename" content="Argentina" />
    <link rel="icon" href="${raiz}favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="${raiz}icono-192.png" type="image/png" sizes="192x192" />
    <link rel="apple-touch-icon" href="${raiz}apple-touch-icon.png" />
    <link rel="manifest" href="${raiz}site.webmanifest" />
    <link rel="alternate" type="text/plain" title="Resumen para asistentes de IA" href="${SITE}llms.txt" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:site_name" content="${NOMBRE}" />
    <meta property="og:title" content="${esc(titulo)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${IMAGEN}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(ALT_IMAGEN)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(titulo)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${IMAGEN}" />
    <meta name="twitter:image:alt" content="${esc(ALT_IMAGEN)}" />
    <script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': grafo(pagina) })}</script>${clarity()}
    <!--seo:fin-->`
}

// Microsoft Clarity: solo en el dominio real (no en vistas previas ni pruebas).
// Con un link como https://cobranzapyme.com.ar/?empresa=ferreteria-lopez, la visita queda etiquetada
// con "empresa" en Clarity (también si después pasa a los términos en la misma pestaña).
function clarity() {
  if (!CLARITY_ID) return ''
  const dominio = DOMINIO.replace(/\./g, '\\.')
  return `
    <script>
      (function () {
        if (!/(^|\\.)${dominio}$/.test(location.hostname)) return;
        (function (c, l, a, r, i, t, y) {
          c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
          t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
          y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
        })(window, document, "clarity", "script", "${CLARITY_ID}");
        try {
          var e = new URLSearchParams(location.search).get("empresa");
          if (e) {
            e = e.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
            if (e) sessionStorage.setItem("cp_empresa", e);
          }
          var g = sessionStorage.getItem("cp_empresa");
          if (g) window.clarity("set", "empresa", g);
        } catch (_) {}
      })();
    </script>`
}

const hoy = () => new Date().toISOString().slice(0, 10)

// Archivos que van en la raíz del sitio
export function archivos() {
  return {
    'robots.txt': `# Buscadores y asistentes de IA pueden leer todo el sitio.
User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${SITE}</loc><lastmod>${hoy()}</lastmod><xhtml:link rel="alternate" hreflang="es-AR" href="${SITE}" /></url>
  <url><loc>${URL_TYC}</loc><lastmod>${hoy()}</lastmod><xhtml:link rel="alternate" hreflang="es-AR" href="${URL_TYC}" /></url>
</urlset>
`,
    'site.webmanifest': JSON.stringify({
      name: NOMBRE, short_name: NOMBRE, lang: 'es-AR', start_url: './', display: 'browser',
      background_color: '#ffffff', theme_color: '#2337ff',
      icons: [{ src: 'icono-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icono-512.png', sizes: '512x512', type: 'image/png' }],
    }, null, 2) + '\n',
    'llms.txt': `# ${NOMBRE}

> Servicio argentino de seguimiento de cobranzas para pymes. Reclamamos las facturas impagas de cada empresa en su nombre y con tono cordial, por email, WhatsApp y llamada. Se paga el 2,5% solo de lo que se cobra, sin abono mensual. El cliente le paga directo a la empresa: la plata nunca pasa por nosotros.

Datos clave:

- Para quién: pymes, comercios y profesionales de la Argentina que le venden a otras empresas.
- Cómo funciona: la empresa sube un Excel o CSV con sus facturas (vencidas o por vencer). El ciclo dura 60 días: del día 1 al 30, emails los primeros días, WhatsApp los días 7 y 14 y una llamada el día 20; del día 31 al 60, un recordatorio por semana y una segunda llamada cerca del día 45. Si no se cobra, la factura vuelve a la empresa con el historial. Empezamos 3 días después del vencimiento, o en el plazo que elija la empresa.
- Precio: 2,5% de lo que se cobra dentro de los 60 días desde el primer mensaje sobre cada factura. Sin abono, sin costo de alta, sin permanencia. Hoy sin IVA adicional.
- Lo que no somos: no somos una agencia de cobranza de deudores en mora ni un estudio jurídico. Somos el paso anterior a esas instancias.
- Carga de facturas: se recomienda subir la lista de facturas abiertas una vez por semana, pero la empresa puede subirla todas las veces que necesite. Las nuevas entran solas al ciclo y las que ya no figuran en la última lista se toman como pagadas.
- Para empezar: una reunión de 15 minutos por videollamada${AGENDA_URL ? '. Se agenda en ' + AGENDA_URL : ''}.
- Estado: el sitio está en etapa de piloto. Las empresas, montos y contactos que aparecen como ejemplo son ficticios.

## Páginas

- [Inicio](${SITE}): qué hacemos, cuánto se paga, simulador con tu Excel e ingreso al panel de clientes.
- [Términos y Condiciones](${URL_TYC}): condiciones completas del servicio (borrador pendiente de revisión legal).

## Preguntas frecuentes

${FAQ.map(([p, r]) => `### ${p}\n\n${r}`).join('\n\n')}
`,
  }
}
