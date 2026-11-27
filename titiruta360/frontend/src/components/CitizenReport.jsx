import { useState } from 'react'
import { reportsApi } from '../api/client'
import { useSocket } from '../hooks/useSocket'

const PLATES = ['Z4B-782','X2M-419','A9K-105','V3T-890','Z9P-312','LP-2048-M']
const INFRACTIONS = [
  'Cobro excesivo > S/ 1.00',
  'Recorte de ruta (no sube a Alto Puno/Salcedo)',
  'Negativa de medio pasaje',
  'Exceso de velocidad / Temeridad',
]

export default function CitizenReport({ onNewReport }) {
  const [plate,     setPlate]     = useState('')
  const [route,     setRoute]     = useState('Línea 18')
  const [infraction,setInfraction]= useState(INFRACTIONS[0])
  const [loading,   setLoading]   = useState(false)
  const [toast,     setToast]     = useState(null)
  const { emit } = useSocket()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!plate.trim()) return
    setLoading(true)
    try {
      const res = await reportsApi.create({ plate: plate.toUpperCase(), route, infraction_type: infraction })
      const report = res.data.data
      // Also broadcast via socket to all connected clients
      emit('report:submit', report)
      onNewReport?.(report)
      setToast({ type: 'success', msg: `✅ Denuncia ${report.ticket_id} registrada en sistema` })
      setPlate('')
      setTimeout(() => setToast(null), 4000)
    } catch (err) {
      setToast({ type: 'error', msg: '❌ Error al registrar. Verifica la conexión.' })
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
          📢 Tiempo Real • Sincronizado
        </span>
        <h3 className="text-base font-bold text-slate-900 mt-1.5">Fiscalización Ciudadana Express</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Unidad Activa (acceso rápido)</label>
          <select
            value={plate}
            onChange={e => setPlate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="">— Elegir o escribir placa —</option>
            {PLATES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Número de Placa *</label>
          <input
            type="text"
            required
            value={plate}
            onChange={e => setPlate(e.target.value.toUpperCase())}
            placeholder="Ej. Z4B-782"
            maxLength={12}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono uppercase font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Ruta</label>
          <select
            value={route}
            onChange={e => setRoute(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option>Línea 18</option>
            <option>Línea 22</option>
            <option>Lanzadera Aeropuerto</option>
            <option>Ruta Lacustre Uros</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Infracción *</label>
          <select
            value={infraction}
            onChange={e => setInfraction(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {INFRACTIONS.map(i => <option key={i}>{i}</option>)}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-60 text-white font-bold text-xs shadow-md shadow-cyan-600/20 flex items-center justify-center gap-2 transition"
        >
          {loading ? '⏳ Registrando...' : '📤 Registrar Denuncia en Centro de Control'}
        </button>
      </form>

      {toast && (
        <div className={`text-xs font-semibold px-3 py-2 rounded-xl ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}
