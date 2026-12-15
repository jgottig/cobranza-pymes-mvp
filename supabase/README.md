# Backend (Supabase)

Proyecto `cobranza-pyme` (plan gratis, región São Paulo). Las migraciones de esta carpeta ya están aplicadas, en este orden.

- **Datos:** empresas y sus usuarios, deudores, facturas (con estado, incluidas las que todavía no vencieron), contactos (cada mensaje y cada respuesta es una fila, con hora exacta, estado de entrega y quién hizo el paso), adjuntos (comprobantes, en el bucket privado `adjuntos`), cargas de listas, liquidaciones de la comisión, versiones y aceptaciones de los Términos, feriados y auditoría.
- **Acceso:** RLS en todas las tablas. Cada empresa solo lee lo suyo. Nadie escribe directo en las tablas: los cambios pasan por funciones (`cargar_facturas`, `confirmar_pago`, `rechazar_pago`, `cambiar_dias_inicio`, `objetar_item`) que verifican que el usuario sea de esa empresa.
- **Solo servidor** (clave secreta, nunca en el sitio): `registrar_pago_informado` (pausa de 72 h), `armar_liquidacion`, `enviar_detalle_liquidacion` (5 días hábiles para objetar).
- **Alta:** al registrarse, la base crea la empresa, el usuario administrador y la aceptación de los Términos en un solo paso, con los datos que manda el sitio en `data.alta`.

El sitio usa solo la URL del proyecto y la clave *publishable*, que es pública a propósito (`src/supabase.js`). Cualquier clave secreta va como secreto de Edge Functions en Supabase, nunca en este repositorio.

Las cuentas reales están apagadas en el sitio público. Para probarlas en un navegador: abrir el sitio con `?real=1` (y `?real=0` para volver a la demo).
