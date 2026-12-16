// Misma regla que usa la función correo-entrante para "ya pagué". El panel la usa de respaldo
// por si una respuesta vieja quedó guardada como "para revisar".
const NO = /\bno (lo |la |los |las |se lo |se la |te lo |te la )?(pague|pagamos|abone|abonamos|transferi|transferimos|deposite|depositamos)\b/
const SING = /\b(ya|lo|la|los|las|se lo|se la|te lo|te la|les|se las|se los)\s+(pague|abone|transferi|deposite|pagaron|abonaron|transfirieron|depositaron)\b/
const PLU_YA = /\bya (lo |la |los |las |se lo |se la |te lo |te la )?(pagamos|abonamos|transferimos|depositamos)\b/
const PLU_PAS = /\b(pagamos|abonamos|transferimos|depositamos)\b[^.\n]{0,40}\b(ayer|la semana pasada|el mes pasado|hace (unos |un par de |dos |tres |\d+ )?dias|el \w+ pasado)\b/
const COMP = /\b(adjunto|te paso|te mando|te envio|les paso|les mando|les envio|envio|mando) (el |la |los )?(comprobante|transferencia)/
const ESTA = /\b(esta|estan|fue|fueron|quedo|quedaron) (pagada|pagadas|pagado|pagados|paga|abonada|abonadas|abonado|saldada|saldado)\b|\bya (pagada|pagado|abonada|abonado|saldada)\b/
const SE = /\bse (pago|abono|transfirio|deposito)\b/
// Frases de "ya pagué" (el texto llega en minúsculas y sin tildes). "Pagamos" sola puede ser futuro, así que pide "ya" o un pasado.
export const diceQuePago = (t) => {
  if (NO.test(t)) return false
  return SING.test(t) || PLU_YA.test(t) || PLU_PAS.test(t) || COMP.test(t) || ESTA.test(t) || SE.test(t)
}
export const normalizar = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
