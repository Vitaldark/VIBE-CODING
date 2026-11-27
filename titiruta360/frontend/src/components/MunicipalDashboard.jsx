import { useState, useEffect } from 'react'
import { dashboardApi, reportsApi } from '../api/client'
import { useSocket } from '../hooks/useSocket'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend, Cell
} from 'recharts'

const STATUS_COLORS = {
  'Pendiente':    { bg: 'bg-amber-50',   text: 'text-amber-800',   border: 'border-amber-200',  badge: 'bg-amber-500'   },
  'En Revisión':  { bg: 'bg-blue-50',    text: 'text-blue-800',    border: 'border-blue-200',   badge: 'bg-blue-500'    },
  'Acta Emitida': { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200',badge: 'bg-emerald-500' },
  'Archivado':    { bg: 'bg-slate-50',   text: 'text-slate-600',   border: 'border-slate-200',  badge: 'bg-slate-400'   },
}

function StatCard({ icon, label, value, sublabel, accent = 'cyan' }) {
  const accents = {
    cyan:   'from-cyan-500 to-blue-600',
    amber:  'from-amber-500 to-orange-600',
    emerald:'from-emerald-500 to-green-600',
    red:    'from-red-500 to-rose-600',
  }
  return (
    <div className={`bg-gradient-to-br ${accents[accent]} text-white rounded-2xl p-4 shadow-md`}>
      <div className="text-2xl">{icon}</div>
      <p className="text-3xl font-extrabold font-mono mt-2">{value}</p>
      <p className="text-sm font-semibold opacity-90 mt-0.5">{label}</p>
      {sublabel && <p className="text-xs opacity-70 mt-0.5">{sublabel}</p>}
    </div>
  )
}

export default function MunicipalDashboard({ newReportProp }) {
  const [stats,   setStats]   = useState(null)
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [alerts,  setAlerts]  = useState([])
  const { on } = useSocket()

  async function loadData() {
    try {
      const [sRes, rRes] = await Promise.all([dashboardApi.getStats(), reportsApi.getAll()])
      setStats(sRes.data.data)
      setReports(rRes.data.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { loadData() }, [])

  // Real-time new report
  useEffect(() => {
    if (newReportProp) {
      setReports(prev => [newReportProp, ...prev])
    }
  }, [newReportProp])

  // Real-time geofence alerts via socket
  useEffect(() => {
    const off = on('geofence:alert', a => {
      setAlerts(prev => [a, ...prev].slice(0, 5))
    })
    return off
  }, [on])

  const handleStatusChange = async (id, status) => {
    try {
      await reportsApi.updateStatus(id, status)
      setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r))
    } catch (e) { console.error(e) }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-slate-500 animate-pulse">Cargando Centro de Control...</p>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">🏛️ Centro de Control Municipal</h2>
          <p className="text-sm text-slate-500">Municipalidad Provincial de Puno — Área de Transporte</p>
        </div>
        <div className="flex gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-full border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {stats?.vehicles?.transmitting ?? '—'} GPS Activos
          </span>
          {stats?.lakeTiticaca && (
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1.5 rounded-full border border-cyan-200">
              🌊 Titicaca: {stats.lakeTiticaca.level}
            </span>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon="📋" label="Denuncias Totales" value={stats?.reports?.total ?? 0} sublabel="Histórico del día" accent="cyan" />
        <StatCard icon="⏳" label="Pendientes" value={stats?.reports?.pending ?? 0} sublabel="Requieren acción" accent="amber" />
        <StatCard icon="📄" label="Actas Emitidas" value={stats?.reports?.issued ?? 0} sublabel="Infractores sancionados" accent="emerald" />
        <StatCard icon="🛰️" label="Cobertura GPS" value={stats?.vehicles?.coverage ?? '—'} sublabel={`${stats?.vehicles?.total ?? 0} unidades activas`} accent="cyan" />
      </div>

      {/* Charts row */}
      {stats && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Demand by hour */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Demanda por Hora (Pasajeros Estimados)</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats.demandHourly} barSize={6} barGap={2}>
                <XAxis dataKey="hour" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Bar dataKey="urban"   fill="#2563eb" name="Urbano"   radius={[2,2,0,0]} />
                <Bar dataKey="tourist" fill="#0891b2" name="Turístico" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fleet GPS adherence */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Adherencia a Ruta por Empresa</h3>
            <div className="space-y-2">
              {stats.fleetStats.map(f => (
                <div key={f.name} className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-700 font-medium truncate max-w-[180px]">{f.name}</span>
                    <span className="text-xs font-bold" style={{ color: f.color }}>{f.adherence}%</span>
                  </div>
                  <div className="bg-slate-100 rounded-full h-2 w-full overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-700"
                      style={{ width: `${f.adherence}%`, background: f.color }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">{f.activeUnits} unidades activas · {f.gpsSignal} señal GPS</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lake Titicaca Water Alert */}
      {stats?.lakeTiticaca && (
        <div className="bg-cyan-900 text-white rounded-2xl px-5 py-4 flex flex-wrap gap-5 items-center">
          <span className="text-2xl">🌊</span>
          <div>
            <p className="text-sm font-bold">Nivel Lago Titicaca — Alerta Hídrica Activa</p>
            <p className="text-xs text-cyan-300 mt-0.5">Nivel actual: <strong>{stats.lakeTiticaca.level}</strong> &nbsp;|&nbsp; Déficit: <strong>{stats.lakeTiticaca.deficit}</strong></p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-cyan-300">Muelle Flotante</p>
            <p className="text-sm font-bold">{stats.lakeTiticaca.muelleStatus}</p>
          </div>
        </div>
      )}

      {/* Geofence alerts */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <h3 className="text-sm font-bold text-red-800 mb-2">🚨 Alertas Geocerca en Tiempo Real</h3>
          <div className="space-y-2">
            {alerts.map(a => (
              <div key={a.id} className="text-xs bg-white px-3 py-2 rounded-xl border border-red-100 flex items-start gap-2">
                <span className="text-red-500">⚠️</span>
                <div>
                  <span className="font-bold">{a.plate}</span> — {a.description}
                  <span className="text-slate-400 ml-2">{new Date(a.timestamp).toLocaleTimeString('es-PE')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">📋 Denuncias — Cola Municipal</h3>
          <span className="text-xs text-slate-500">{reports.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider">
              <tr>
                {['Ticket','Hora','Placa','Ruta','Infracción','Estado','Acción'].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map(r => {
                const c = STATUS_COLORS[r.status] || STATUS_COLORS['Archivado']
                return (
                  <tr key={r.id} className="hover:bg-slate-50 transition">
                    <td className="px-4 py-2.5 font-mono font-bold text-cyan-700">{r.ticket_id}</td>
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{String(r.timestamp).slice(11,16)}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{r.plate}</td>
                    <td className="px-4 py-2.5 text-slate-700 whitespace-nowrap">{r.route}</td>
                    <td className="px-4 py-2.5 text-slate-700 max-w-[200px] truncate">{r.infraction_type}</td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${c.bg} ${c.text} border ${c.border}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      {r.status === 'Pendiente' && (
                        <button
                          onClick={() => handleStatusChange(r.id, 'Acta Emitida')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 transition"
                        >
                          Emitir Acta
                        </button>
                      )}
                      {r.status !== 'Pendiente' && (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
