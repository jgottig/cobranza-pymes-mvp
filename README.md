# Cobranza Pyme · sitio y demo

Sitio en castellano rioplatense para un servicio de cobranza automatizada para pymes argentinas que le facturan a otras empresas. Nombre provisorio.

**Demo:** datos ficticios. No se envían emails, WhatsApp ni llamadas reales. Los archivos que se suben se leen solo en el navegador.

## Qué tiene

- Landing con beneficios y precio (5% de lo recuperado, sin abono mensual).
- Calculadora de ahorro por mes.
- Comparación con descontar facturas o cheques en un banco o financiera (las tasas son estimaciones editables).
- Demo: subís un Excel o CSV, detectamos las columnas (cliente, email, teléfono, monto, factura y, opcional, vencimiento), te mostramos lo que entendimos y simulamos la secuencia del día 1 al día 20, hasta el pago.
- Archivos de ejemplo: `public/ejemplo-facturas.xlsx` y `public/ejemplo-facturas.csv`.

## Tecnología

React 18 + Vite 5, sin backend. Lectura de Excel/CSV con SheetJS (`xlsx`), que se carga solo al subir un archivo.

```
npm install
npm run dev      # servidor local
npm run build    # genera dist/ (sitio estático)
```

Cada push a `main` publica el sitio en GitHub Pages con `.github/workflows/pages.yml`.

## Reglas (en `src/data.js`)

- Comisión: 5% de lo recuperado.
- Recuperada: pagada dentro de los 60 días desde el primer mensaje, verificado comparando la lista de facturas cada mes.
- La plata nunca pasa por el servicio: el cliente le paga directo a la pyme.
