# Cobranza Pyme · demo (MVP)

Demo del servicio de cobranza automatizada para pymes argentinas (5 a 50 personas) con facturas vencidas a otras empresas. Todo el front end está en castellano rioplatense.

**Es una demo:** usa datos ficticios y no envía emails, WhatsApp ni llamadas reales. Los archivos que subís se leen solo en el navegador.

## Qué muestra

- **Inicio** (`#inicio`): propuesta de valor, cómo funciona, precio (5% de lo recuperado, sin abono) y preguntas frecuentes.
- **Cargar facturas** (`#cargar`): subida de Excel o CSV (columnas `cliente, cuit, email, telefono, factura, monto, vencimiento`), o datos de ejemplo.
- **Panel** (`#panel`): total vencido, antigüedad de la deuda, clientes atrasados y, por cliente, la secuencia de recordatorios con los textos de cada mensaje (email → WhatsApp → llamada → voz IA, próximamente).
- **Recupero** (`#recupero`): facturas pagadas dentro de los 60 días desde el primer mensaje, comisión del 5% y lo que le queda a la pyme.

## Tecnología

React 18 + Vite 5, sin backend. Lectura de Excel/CSV con SheetJS, que se carga desde cdnjs solo al subir un archivo.

```
npm install
npm run dev      # servidor local
npm run build    # genera dist/ (sitio estático)
```

## Reglas del negocio (en `src/data.js`)

- Comisión: 5% de lo recuperado. Sin abono mensual.
- Primer mensaje: 3 días después del vencimiento.
- Recuperada: pagada dentro de los 60 días desde el primer mensaje. Se verifica comparando la lista de facturas cada mes.
- La plata nunca pasa por el servicio: el cliente le paga directo a la pyme.

`public/ejemplo-facturas.csv` es un archivo de ejemplo para probar la carga.
