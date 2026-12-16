# Cobranza Pyme · sitio y demo

Sitio en castellano rioplatense para un servicio de cobranza automatizada para pymes argentinas que le facturan a otras empresas. Nombre provisorio.

**Demo:** datos ficticios. No se envían emails, WhatsApp ni llamadas reales. Los archivos que se suben se leen solo en el navegador.

## Qué tiene

Una sola página corta:

- Titular y precio: 2,5% de lo recuperado, sin abono mensual.
- Camino de una factura vencida (factura vencida, nosotros, cobranza en mora, vía legal).
- Calculadora "¿Cuánto pagarías?": monto vencido y porcentaje recuperado (ejemplo editable, no es una tasa garantizada); el pago es el 2,5% de lo recuperado.
- Simulador (`#simulador`): las columnas que necesita el Excel (cliente, email, teléfono, monto, factura y vencimiento), archivos de ejemplo, carga del Excel o CSV, detección de columnas y la secuencia del día 1 al día 20, hasta el pago.
- Sección "Hacele el seguimiento desde un tablero" con una vista previa y un link al panel de ejemplo.
- Alta (`#empezar`, en `src/Alta.jsx`): sin links en el sitio por ahora (primero coordinamos una reunión de 15 minutos). Alta en modo demo con datos de la empresa, cuántos días después del vencimiento empezar a reclamar (3 por defecto), condiciones (borrador pendiente de revisión legal) y carga del Excel con facturas vencidas o por vencer. No hay backend: no se crea ninguna cuenta y no se guarda ni se envía nada.
- Panel de clientes (`#panel`, en `src/Panel.jsx` y `src/panelDatos.js`): botón "Entrar al tablero" (cuenta de ejemplo test-admin) para mostrar en reuniones. No hay contraseña ni usuarios reales; todos los datos son inventados. Muestra el estado de cada factura, el flujo "ya pagué" (pausa de hasta 72 h y confirmación con un toque) y ejemplos de revisión automática de comprobantes.
- Términos y Condiciones completos (`#terminos`, en `src/Terminos.jsx`): borrador pendiente de revisión legal, con datos entre corchetes a completar (razón social, CUIT, domicilio, jurisdicción). La comisión es 2,5% + IVA si corresponde; hoy el prestador es monotributista (factura C, sin IVA), y los TyC prevén sumar IVA con 30 días de aviso si eso cambia. Se abre desde "Leer TyC completos" en el paso de condiciones del alta y desde el pie.
- Propuestas de diseño (`public/disenos/`): tres estilos (Confianza, Cercano, Fintech) con el mismo texto, para elegir. Son páginas aparte y no cambian el sitio actual.
- Agendá 15 minutos: todos los botones usan `AGENDA_URL`, en `src/seo.js`. Mientras esté vacío llevan a la sección `#agenda` de la portada.

## Tecnología

React 18 + Vite 5, sin backend. Lectura de Excel/CSV con SheetJS (`xlsx`), que se carga solo al subir un archivo.

```
npm install
npm run dev      # servidor local
npm run build    # genera dist/ (sitio estático)
```

Cada push a `main` publica el sitio en GitHub Pages con `.github/workflows/pages.yml`.

## Correo gestion@

Cómo salen los reclamos desde `gestion@cobranzapyme.com.ar` y cómo se guardan las respuestas (Resend, Cloudflare Email Routing, Edge Functions y tablas): ver [`docs/correo-gestion.md`](docs/correo-gestion.md).

## Reglas (en `src/data.js`)

- Comisión: 2,5% de lo recuperado.
- Recuperada: pagada dentro de los 60 días desde el primer mensaje, verificado comparando la lista de facturas cada mes.
- La plata nunca pasa por el servicio: el cliente le paga directo a la pyme.

## SEO y GEO

- El dominio está en `src/seo.js` (`SITE_URL`, con barra final). Para pasar a otro dominio, cambialo ahí o compilá con `SITE_URL=https://nuevo-dominio/ npm run build`.
- `npm run build` arma el `<head>` (título, descripción, canonical, Open Graph, Twitter, datos estructurados schema.org: Organization, Service, FAQPage) y genera `robots.txt`, `sitemap.xml`, `llms.txt` y `site.webmanifest`.
- Después del build, `scripts/prerender.mjs` deja el contenido ya escrito en `index.html` y crea `terminos/index.html`, para que buscadores y asistentes de IA lo lean sin ejecutar JavaScript.
- Las preguntas frecuentes están en `src/seo.js` y se usan en la página, en los datos estructurados y en `llms.txt`.
- En GitHub Pages el sitio vive en una subcarpeta, así que `robots.txt` recién cuenta cuando esté en un dominio propio. El sitemap se puede cargar igual en Google Search Console.
