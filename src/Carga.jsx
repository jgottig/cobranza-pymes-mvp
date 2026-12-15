import React, { useMemo, useState } from 'react'
import { CAMPOS, EJEMPLO, aFecha, hoy0, pesos } from './data.js'

// Lectura del Excel o CSV, detección de columnas y resumen.
// Se usa en la demo de la portada y en el alta ("Empezá ahora").

const BASE = import.meta.env.BASE_URL

const normal = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[_.]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()

export function detectar(cabeceras) {
  const mapa = {}
  const usadas = new Set()
  for (const c of CAMPOS) {
    const exacta = cabeceras.find((h) => !usadas.has(h) && c.alias.includes(normal(h)))
    const parcial = exacta || cabeceras.find((h) => !usadas.has(h) && c.alias.some((a) => a.length > 3 && normal(h).includes(a)))
    mapa[c.id] = parcial || ''
    if (parcial) usadas.add(parcial)
  }
  return mapa
}

export function aMonto(v) {
  if (typeof v === 'number') return v
  let s = String(v ?? '').replace(/[$\sARS]/g, '')
  if (!s) return null
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.')
  else s = s.replace(/[.,](?=\d{3}(\D|$))/g, '')
  const n = parseFloat(s)
  return isNaN(n) ? null : n
}

export function aTexto(v) {
  return String(v ?? '').trim()
}

// Excel guarda las fechas como número de días desde 1899-12-30
export function aFechaTexto(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000)
    return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()].map((n) => String(n).padStart(2, '0')).join('/')
  }
  return aTexto(v)
}

export async function leerArchivo(file) {
  const XLSX = await import('xlsx')
  const buf = await file.arrayBuffer()
  // Los CSV se leen como texto UTF-8 y sin convertir fechas (así 02/11 es 2 de noviembre)
  const wb = /\.csv$/i.test(file.name)
    ? XLSX.read(new TextDecoder('utf-8').decode(buf), { type: 'string', raw: true })
    : XLSX.read(buf, { type: 'array' })
  const hoja = wb.Sheets[wb.SheetNames[0]]
  return XLSX.utils.sheet_to_json(hoja, { defval: '', raw: true })
}

export function CargaFacturas({ despues, idPaso = 'entendimos', primerPaso = 1 }) {
  const [filas, setFilas] = useState(null)
  const [cabeceras, setCabeceras] = useState([])
  const [mapa, setMapa] = useState({})
  const [archivo, setArchivo] = useState('')
  const [error, setError] = useState('')
  const [arrastre, setArrastre] = useState(false)
  const [vuelta, setVuelta] = useState(0)

  const cargar = (rows, nombre) => {
    if (!rows.length) { setError('El archivo no tiene filas.'); return }
    const cab = Object.keys(rows[0])
    setFilas(rows); setCabeceras(cab); setMapa(detectar(cab)); setArchivo(nombre); setError(''); setVuelta((v) => v + 1)
    setTimeout(() => document.getElementById(idPaso)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const subir = async (file) => {
    if (!file) return
    try {
      cargar(await leerArchivo(file), file.name)
    } catch {
      setError('No pudimos leer el archivo. Probá con un .xlsx o un .csv.')
    }
  }

  const facturas = useMemo(() => {
    if (!filas) return []
    return filas.map((r) => {
      const v = (id) => (mapa[id] ? r[mapa[id]] : '')
      return {
        cliente: aTexto(v('cliente')),
        email: aTexto(v('email')),
        telefono: aTexto(v('telefono')),
        monto: aMonto(v('monto')),
        factura: aTexto(v('factura')),
        vencimiento: aFechaTexto(v('vencimiento')),
      }
    }).filter((f) => f.cliente || f.factura)
  }, [filas, mapa])

  const faltan = CAMPOS.filter((c) => c.obligatorio && !mapa[c.id])
  const validas = facturas.filter((f) => f.cliente && f.monto != null)
  const total = validas.reduce((s, f) => s + f.monto, 0)
  const clientes = new Set(validas.map((f) => f.cliente)).size
  const hoy = hoy0()
  const vencidas = validas.filter((f) => { const d = aFecha(f.vencimiento); return d && d < hoy })
  const porVencer = validas.filter((f) => { const d = aFecha(f.vencimiento); return d && d >= hoy })
  const sinFecha = validas.length - vencidas.length - porVencer.length
  const lista = filas && faltan.length === 0 && validas.length > 0
  const n = (k) => primerPaso + k

  return (
    <>
      <div className="demo-dos">
        <div className="paso-demo">
          <h3><span className="paso-n">{n(0)}</span> Columnas que necesitás</h3>
          <ul className="chips">
            {CAMPOS.map((c) => (
              <li key={c.id} className={c.obligatorio ? '' : 'opc'}>
                <b>{c.nombre}{c.obligatorio ? '' : ' (opcional)'}</b>
                <span>{c.ej}</span>
              </li>
            ))}
          </ul>
          <p className="chico">Una fila por factura. Aceptamos nombres parecidos, como “Razón social” o “Importe”.</p>
          <div className="acciones">
            <a className="boton linea-n" href={BASE + 'ejemplo-facturas.xlsx'} download>Ejemplo en Excel</a>
            <a className="boton linea-n" href={BASE + 'ejemplo-facturas.csv'} download>Ejemplo en CSV</a>
          </div>
        </div>

        <div className="paso-demo">
          <h3><span className="paso-n">{n(1)}</span> Subí tu archivo para simularlo</h3>
          <label
            className={'zona' + (arrastre ? ' activa' : '')}
            onDragOver={(e) => { e.preventDefault(); setArrastre(true) }}
            onDragLeave={() => setArrastre(false)}
            onDrop={(e) => { e.preventDefault(); setArrastre(false); subir(e.dataTransfer.files[0]) }}
          >
            <input type="file" accept=".xlsx,.xls,.csv" onChange={(e) => subir(e.target.files[0])} />
            <b>Arrastrá tu archivo o tocá acá</b>
            <span>.xlsx, .xls o .csv</span>
          </label>
          <div className="acciones">
            <button className="boton negro-b" onClick={() => cargar(EJEMPLO, 'Datos de ejemplo')}>Usar datos de ejemplo</button>
          </div>
          {error && <p className="error">{error}</p>}
        </div>
      </div>

      {filas && (
        <div className="paso-demo" id={idPaso}>
          <h3><span className="paso-n">{n(2)}</span> Esto entendimos</h3>
          <p className="chico">{archivo} · {filas.length} filas. Si una columna quedó mal, elegila vos.</p>
          <div className="mapeo">
            {CAMPOS.map((c) => (
              <label key={c.id} className={'map ' + (mapa[c.id] ? 'ok' : c.obligatorio ? 'falta' : 'opc')}>
                <span className="map-cab">
                  <b>{c.nombre}</b>
                  <em>{mapa[c.id] ? 'Encontrada' : c.obligatorio ? 'Falta' : 'Opcional'}</em>
                </span>
                <select value={mapa[c.id] || ''} onChange={(e) => setMapa((m) => ({ ...m, [c.id]: e.target.value }))}>
                  <option value="">Sin columna</option>
                  {cabeceras.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </div>
          {faltan.length > 0 ? (
            <p className="error">Falta {faltan.map((c) => c.nombre.toLowerCase()).join(', ')}. Elegí la columna o agregala a tu archivo.</p>
          ) : (
            <div className="resumen">
              <div><b>{validas.length}</b><span>facturas</span></div>
              <div><b>{clientes}</b><span>clientes</span></div>
              <div><b>{pesos(total)}</b><span>a cobrar</span></div>
            </div>
          )}
        </div>
      )}

      {lista && despues({ validas, total, clientes, vencidas, porVencer, sinFecha, vuelta, archivo, paso: n(3) })}
    </>
  )
}
