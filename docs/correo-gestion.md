# Correo gestion@cobranzapyme.com.ar

Este documento explica qué hicimos con la casilla `gestion@cobranzapyme.com.ar`, por qué, y dónde está cada pieza. Nunca hay que escribir claves ni contraseñas en este repositorio: acá solo van los nombres.

## Por qué existe gestion@

Hay dos casillas con funciones distintas:

- **juli@cobranzapyme.com.ar:** la casilla de Juli para hablar con personas (clientes, prospectos). Se usa desde la casilla personal de Juli en Gmail, que envía con el SMTP de Resend.
- **gestion@cobranzapyme.com.ar:** la casilla del sistema. Desde acá salen los reclamos y avisos automáticos, y acá llegan las respuestas de los deudores. Así los mensajes automáticos no se mezclan con los personales, y el sistema puede leer y guardar cada respuesta.

Hoy gestion@ se usa para la demo del panel ("Generar reclamo" con un email real). Más adelante la van a usar los reclamos reales.

## Envío (salida)

1. En el panel de demo, quien da la reunión escribe un email real y toca "Generar reclamo". La primera vez pide la "clave de envío", que el navegador recuerda después.
2. El panel llama a la Edge Function `demo-reclamo` (`supabase/functions/demo-reclamo`). La función:
   - revisa la clave de envío en el servidor y da un permiso que dura 4 horas;
   - acepta un solo destinatario y rechaza los dominios de ejemplo;
   - limita los envíos: 5 por hora, 20 por día y 3 por día a la misma dirección;
   - guarda el envío en la tabla `demo_envios`;
   - manda el email por la API de Resend, desde `gestion@`, con respuesta (`reply_to`) a `gestion@`.
3. El asunto lleva una referencia de 6 letras y números, por ejemplo `Factura A-0003-00002139 pendiente de pago (ref. ABC234)`. El texto termina con `Referencia: ABC234`. Esa referencia sirve para unir la respuesta con el envío.
4. Los envíos de demo se borran solos a los 30 días.

## Respuestas (entrada)

1. En Cloudflare, Email Routing tiene una regla: lo que llega a `gestion@` va al Worker `gestion-correo` (código en `cloudflare/gestion-worker.js`).
2. El Worker hace dos cosas:
   - reenvía una copia a `DESTINO` (la casilla personal de Juli), para que nada se pierda aunque falle lo demás;
   - manda el email completo a la Edge Function `correo-entrante`, con el encabezado `x-clave-entrante`.
3. `correo-entrante` (`supabase/functions/correo-entrante`):
   - rechaza el pedido si la clave no coincide con `ENTRANTE_SECRETO`;
   - guarda solo el texto nuevo de la respuesta, sin lo citado de mails anteriores;
   - cuenta los adjuntos, pero no los guarda;
   - une la respuesta con el envío por la referencia (`ref. XXXXXX` o `Referencia:`), o si no la encuentra, por quién la manda;
   - la clasifica con reglas simples (dice que pagó, promete fecha, pide cuotas, discute la factura, respuesta automática, pide que no le escriban, etc.);
   - la guarda en la tabla `correos_entrantes`.
4. El panel de demo mira cada 20 segundos si llegó una respuesta y la muestra en la conversación de esa factura. Si el cliente dice que ya pagó, la factura pasa a "Pago informado".

Para los reclamos reales, cada respuesta se va a guardar además en la tabla `contactos`, que es el historial por factura.

## Dónde está cada clave (solo nombres)

**Supabase** (proyecto cobranza-pyme → Edge Functions → Secrets):

- `RESEND_API_KEY`: la clave de Resend con permiso de envío. En Resend conviene que tenga un nombre fijo, `cobranza-pyme-envios`, porque también la van a usar los reclamos reales.
- `DEMO_CLAVE_ENVIO`: la clave de envío que se escribe en el panel de demo. Es distinta de la contraseña de la cuenta de ejemplo.
- `ENTRANTE_SECRETO`: una frase larga inventada que protege `correo-entrante`.

**Cloudflare** (Worker `gestion-correo` → Settings → Variables and Secrets, en Production):

- `DESTINO`: texto común, la casilla personal de Juli. Tiene que estar verificada en Email Routing.
- `ENTRANTE_SECRETO`: tipo Secret. Tiene que ser igual al de Supabase.

La dirección de `correo-entrante` está escrita en el código del Worker. Es pública y no es secreta.

## Tablas

- `demo_envios`: cada email de demo, con su referencia, destinatario, estado y respuesta de Resend.
- `demo_intentos`: intentos de clave de envío, para frenar a quien prueba claves.
- `correos_entrantes`: cada email que llegó a gestion@, con su texto, clasificación y el envío al que responde.

Las tres tienen RLS prendido y ninguna política: solo las funciones del servidor pueden leer y escribir.

## Límites

- Los emails de más de 1 MB se reenvían a la casilla personal de Juli, pero no se guardan en Supabase.
- De cada respuesta se guarda solo el texto nuevo; los adjuntos solo se cuentan.
- Si `RESEND_API_KEY` no está cargada, el panel avisa y no sale nada.

## Estado al 16/12/2026

- Edge Functions `demo-reclamo` y `correo-entrante`: publicadas.
- Worker `gestion-correo`: publicado, con `DESTINO` y `ENTRANTE_SECRETO` cargadas.
- Regla de Email Routing para gestion@: en creación.
- Falta probar un envío y una respuesta de punta a punta.
