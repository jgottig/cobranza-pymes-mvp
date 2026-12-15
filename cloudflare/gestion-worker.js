// Worker de Cloudflare para gestion@cobranzapyme.com.ar (Email Routing → "Send to a Worker").
//
// 1) Reenvía cada email a tu casilla (variable DESTINO, una dirección ya verificada en Email Routing).
// 2) Manda una copia a Supabase, que la guarda y la une al reclamo de la demo.
// Variables del Worker (Settings → Variables and Secrets), NUNCA escritas acá:
//   DESTINO           tu email personal (tipo texto)
//   ENTRANTE_SECRETO  la misma frase larga que cargaste en Supabase (tipo secreto)

const FUNCION = 'https://adbiwoseirazgysoamqr.supabase.co/functions/v1/correo-entrante'

export default {
  async email(message, env, ctx) {
    // Primero tu copia: si lo demás falla, el email igual te llega
    if (env.DESTINO) await message.forward(env.DESTINO)
    if (!env.ENTRANTE_SECRETO || message.rawSize > 1000000) return
    const crudo = await new Response(message.raw).arrayBuffer()
    ctx.waitUntil(
      fetch(FUNCION, {
        method: 'POST',
        headers: {
          'content-type': 'message/rfc822',
          'x-clave-entrante': env.ENTRANTE_SECRETO,
          'x-de': message.from,
          'x-para': message.to,
        },
        body: crudo,
      }).catch(() => {}),
    )
  },
}
