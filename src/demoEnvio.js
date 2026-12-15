// Envío REAL desde la cuenta de ejemplo: habla con la Edge Function "demo-reclamo" de Supabase.
// Acá no hay ninguna clave: la clave de envío la escribe quien da la demo y la verifica el servidor,
// que devuelve un permiso firmado por 4 horas. El permiso queda solo en la memoria de esta pestaña.
import { SUPABASE_URL } from './supabase.js'

const URL_FUNCION = `${SUPABASE_URL}/functions/v1/demo-reclamo`
const SIN_CONEXION = 'No pudimos conectar con el servidor. No salió nada.'

export async function pedirDemo(cuerpo) {
  try {
    const r = await fetch(URL_FUNCION, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
    const datos = await r.json().catch(() => ({}))
    if (r.ok) return datos
    return { error: datos.error || 'servidor', mensaje: datos.mensaje || SIN_CONEXION }
  } catch {
    return { error: 'red', mensaje: SIN_CONEXION }
  }
}

// Un email con forma válida. Los de ejemplo (.ejemplo) no salen: se simulan en pantalla.
export const emailReal = (t) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(t.trim()) && !/\.(example|ejemplo|test|invalid)$/i.test(t.trim())
