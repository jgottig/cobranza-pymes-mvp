# Backend (Supabase)

Proyecto `cobranza-pyme` (plan gratis, región São Paulo). Las migraciones de esta carpeta ya están aplicadas, en este orden.

- **Datos:** empresas y sus usuarios, deudores, facturas (con estado, incluidas las que todavía no vencieron), contactos (cada mensaje y cada respuesta es una fila, con hora exacta, estado de entrega y quién hizo el paso), adjuntos (comprobantes, en el bucket privado `adjuntos`), cargas de listas, liquidaciones de la comisión, versiones y aceptaciones de los Términos, feriados y auditoría.
- **Acceso:** RLS en todas las tablas. Cada empresa solo lee lo suyo. Nadie escribe directo en las tablas: los cambios pasan por funciones (`cargar_facturas`, `confirmar_pago`, `rechazar_pago`, `cambiar_dias_inicio`, `objetar_item`) que verifican que el usuario sea de esa empresa.
- **Solo servidor** (clave secreta, nunca en el sitio): `registrar_pago_informado` (pausa de 72 h), `armar_liquidacion`, `enviar_detalle_liquidacion` (5 días hábiles para objetar).
- **Alta:** al registrarse, la base crea la empresa, el usuario administrador y la aceptación de los Términos en un solo paso, con los datos que manda el sitio en `data.alta`.

El sitio usa solo la URL del proyecto y la clave *publishable*, que es pública a propósito (`src/supabase.js`). Cualquier clave secreta va como secreto de Edge Functions en Supabase, nunca en este repositorio.

Las cuentas reales están apagadas en el sitio público. Para probarlas en un navegador: abrir el sitio con `?real=1` (y `?real=0` para volver a la demo).

## Envío real desde la demo y respuestas a gestion@

- **`functions/demo-reclamo`**: desde la cuenta de ejemplo (usuario `test`), "Generar reclamo" con un email real manda **un** email de verdad desde `gestion@cobranzapyme.com.ar`, con una factura inventada que vive en el servidor. Pide la *clave de envío* (secreto `DEMO_CLAVE_ENVIO`), que verifica el servidor. Límites: 5 por hora, 20 por día, 3 por día a la misma dirección, 5 claves mal por hora. Los envíos se borran a los 30 días.
- **`functions/correo-entrante`**: recibe del Worker de Cloudflare cada email que llega a `gestion@`, lo guarda en `correos_entrantes`, lo une al envío de la demo (por la referencia del asunto) y lo clasifica con reglas simples. Exige la cabecera `x-clave-entrante` igual al secreto `ENTRANTE_SECRETO`.
- **`../cloudflare/gestion-worker.js`**: el Worker de Email Routing para `gestion@`: te reenvía cada email y manda una copia a `correo-entrante`.
- Tablas `demo_envios`, `demo_intentos` y `correos_entrantes`: solo las usa el servidor (RLS sin políticas, sin permisos para anon ni authenticated).

Secretos (Supabase → Edge Functions → Secrets), nunca en este repositorio: `RESEND_API_KEY`, `DEMO_CLAVE_ENVIO`, `ENTRANTE_SECRETO`.
