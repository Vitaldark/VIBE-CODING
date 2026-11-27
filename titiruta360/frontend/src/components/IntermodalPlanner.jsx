import { useState } from 'react'
import { intermodalApi, schedulesApi } from '../api/client'

const ORIGINS = [
  { id: 'airport',  label: 'Aeropuerto Inca Manco Cápac (Juliaca)' },
  { id: 'terminal', label: 'Terminal Terrestre Puno' },
  { id: 'plaza',    label: 'Plaza de Armas Puno' },
]
const DESTINATIONS = [
  { id: 'uros',      label: 'Islas Flotantes de los Uros' },
  { id: 'sillustani',label: 'Complejo Arqueológico Sillustani' },
  { id: 'chucuito',  label: 'Chucuito — Templo de la Fertilidad' },
  { id: 'capachica', label: 'Península de Capachica / Llachón' },
]
const MODE_ICONS = { shuttle:'🚐', bus:'🚌', boat:'⛵', van:'🚐', walk:'🚶', foot:'🚶' }

export default function IntermodalPlanner({ onPassGenerated }) {
  const [origin,  setOrigin]  = useState('airport')
  const [dest,    setDest]    = useState('uros')
  const [pax,     setPax]     = useState(2)
  const [plan,    setPlan]    = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  async function handlePlan() {
    setLoading(true); setError(null); setPlan(null)
    try {
      const res = await intermodalApi.plan({ origin, destination: dest, passengers: pax })
      setPlan(res.data.data)
    } catch (e) {
      setError('No se pudo calcular la ruta. Intenta con otra combinación.')
    } finally { setLoading(false) }
  }

  const originLabel = ORIGINS.find(o => o.id === origin)?.label
  const destLabel   = DESTINATIONS.find(d => d.id === dest)?.label

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">Conectividad Aeropuerto – Ciudad – Lago – Circuitos</span>
        <h2 className="text-xl font-bold text-slate-900 mt-0.5">Planificador Intermodal Puerta a Puerta</h2>
        <p className="text-xs text-slate-500 mt-1">Articula vuelos en Juliaca, lanzaderas, puerto flotante y circuitos Quechua y Aymara.</p>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1">Origen</label>
          <select value={origin} onChange={e => setOrigin(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500">
            {ORIGINS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1">Destino</label>
          <select value={dest} onChange={e => setDest(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500">
            {DESTINATIONS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Pasajeros</label>
          <select value={pax} onChange={e => setPax(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500">
            {[1,2,3,4].map(n => <option key={n} value={n}>{n} Pasajero{n>1?'s':''}</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button onClick={handlePlan} disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition">
            {loading ? '⏳' : '🗺️'} {loading ? 'Calculando...' : 'Calcular Ruta'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-xl border border-red-200">{error}</p>}

      {/* Route result */}
      {plan && (
        <div className="border-t border-slate-200 pt-5 space-y-4">
          {/* Summary header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{originLabel} → {destLabel}</p>
              <p className="text-sm font-bold text-slate-800">⏱ {plan.totalTime} &nbsp;|&nbsp; 👥 {plan.passengers} pax</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Tarifa total ({plan.passengers} pax)</p>
              <p className="text-2xl font-extrabold text-emerald-700">S/ {plan.totalFare}</p>
              <p className="text-xs text-slate-500">S/ {plan.farePerPerson} / persona</p>
            </div>
          </div>

          {/* Steps timeline */}
          <div className="space-y-3">
            {plan.steps.map((s, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-cyan-50 border-2 border-cyan-200 flex items-center justify-center text-sm flex-shrink-0">
                    {MODE_ICONS[s.mode] || '🚌'}
                  </div>
                  {i < plan.steps.length - 1 && <div className="w-0.5 h-6 bg-slate-200 mt-1" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap justify-between gap-1">
                    <p className="text-sm font-semibold text-slate-900">{s.label}</p>
                    <span className="text-xs font-mono font-bold text-cyan-700">{s.departure}</span>
                  </div>
                  <p className="text-xs text-slate-500">{s.detail}</p>
                  {s.note && <p className="text-xs text-amber-600 mt-0.5">ℹ️ {s.note}</p>}
                  <div className="flex gap-3 mt-1">
                    <span className="text-xs text-slate-500">⏱ {s.time}</span>
                    {s.fare > 0 && <span className="text-xs font-semibold text-emerald-700">S/ {s.fare.toFixed(2)}</span>}
                    {s.fare === 0 && <span className="text-xs text-slate-400">Gratuito</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Generate pass */}
          <button
            onClick={() => onPassGenerated?.(plan)}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition"
          >
            🎫 Generar Pase Único Intermodal QR — Código: {plan.reservationCode}
          </button>
        </div>
      )}
    </div>
  )
}
