import { useState, useEffect } from 'react'
import { faresApi } from '../api/client'

const ROUTES = [
  { id: 'L18',  label: 'Línea 18 (Alto Puno – Centro – Salcedo)' },
  { id: 'L22',  label: 'Línea 22 (Terminal – Puerto Muelle)' },
  { id: 'AERO', label: 'Lanzadera Aeropuerto Juliaca → Puno' },
  { id: 'LAKE', label: 'Lancha Turística (Muelle → Islas Uros)' },
]
const PASSENGER_TYPES = [
  { id: 'adult',      label: 'Adulto' },
  { id: 'university', label: 'Universitario / Instituto — Medio Pasaje' },
  { id: 'school',     label: 'Escolar — Medio Pasaje' },
]

export default function FareCalculator() {
  const [routeId,   setRouteId]   = useState('L18')
  const [passType,  setPassType]  = useState('adult')
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(false)

  async function calculate() {
    setLoading(true)
    try {
      const res = await faresApi.calculate(routeId, passType)
      setResult(res.data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { calculate() }, [routeId, passType])

  const amount = result?.data?.amount ?? '--'
  const basis  = result?.data?.legal_basis ?? ''
  const warn   = result?.overcharge_warning

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full">
          ✅ Tarifa Protegida
        </span>
        <h3 className="text-base font-bold text-slate-900 mt-1.5">Calculadora de Tarifa Oficial</h3>
        <p className="text-xs text-slate-500">Ordenanza Municipal 106-2026 / Indecopi</p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">1. Servicio / Ruta</label>
          <select
            value={routeId}
            onChange={e => setRouteId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {ROUTES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">2. Tipo de Pasajero</label>
          <select
            value={passType}
            onChange={e => setPassType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {PASSENGER_TYPES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>

        {/* Result card */}
        <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">Tarifa Legal Vigente</p>
              <p className="text-4xl font-extrabold font-mono mt-1">
                {loading ? '...' : `S/ ${Number(amount).toFixed(2)}`}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">{basis}</p>
            </div>
            <div className="bg-white p-2 rounded-xl shrink-0">
              <svg className="w-14 h-14 text-slate-900" viewBox="0 0 36 36" fill="currentColor">
                <rect x="2" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
                <rect x="5" y="5" width="4" height="4"/>
                <rect x="24" y="2" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
                <rect x="27" y="5" width="4" height="4"/>
                <rect x="2" y="24" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
                <rect x="5" y="27" width="4" height="4"/>
                <rect x="15" y="4" width="4" height="4"/>
                <rect x="15" y="14" width="6" height="6"/>
                <rect x="24" y="16" width="4" height="4"/>
                <rect x="16" y="26" width="5" height="5"/>
                <rect x="26" y="25" width="7" height="7"/>
              </svg>
              <span className="block text-[9px] font-mono font-bold text-slate-700 text-center mt-1">ORD-106</span>
            </div>
          </div>
          {warn && (
            <div className="mt-3 pt-2.5 border-t border-white/15 flex items-start gap-2 text-[11px] text-amber-300">
              <span>⚠️</span>
              <span>{warn}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
