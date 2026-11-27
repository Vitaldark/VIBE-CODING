import { useState, useEffect, useCallback } from 'react'
import MapView from './components/MapView'
import FareCalculator from './components/FareCalculator'
import CitizenReport from './components/CitizenReport'
import IntermodalPlanner from './components/IntermodalPlanner'
import MunicipalDashboard from './components/MunicipalDashboard'
import { useSocket } from './hooks/useSocket'
import { schedulesApi } from './api/client'

const TABS = [
  { id: 'map',        label: '🗺️ Mapa GPS',         desc: 'Flota en tiempo real' },
  { id: 'intermodal', label: '🔗 Intermodal',        desc: 'Planificador puerta a puerta' },
  { id: 'citizen',    label: '📢 Fiscalización',     desc: 'Reporta una infracción' },
  { id: 'dashboard',  label: '🏛️ Centro de Control', desc: 'Panel Municipal' },
]

const ROUTE_FILTERS = [
  { id: 'all',  label: 'Todas',   color: '#64748b' },
  { id: 'L18',  label: 'L18',     color: '#2563eb' },
  { id: 'L22',  label: 'L22',     color: '#16a34a' },
  { id: 'AERO', label: 'AERO',    color: '#d97706' },
  { id: 'LAKE', label: 'Lacustre',color: '#0891b2' },
]

function LiveClock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className="font-mono text-xs text-cyan-300">{time.toLocaleTimeString('es-PE')}</span>
}

function PassModal({ plan, onClose }) {
  if (!plan) return null
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="text-center space-y-1 mb-4">
          <div className="text-5xl">🎫</div>
          <h3 className="text-lg font-extrabold text-slate-900">Pase Único Intermodal</h3>
          <p className="text-xs text-slate-500">TitiRuta 360 · Región Puno</p>
        </div>
        {/* QR placeholder */}
        <div className="bg-slate-900 rounded-2xl p-4 flex items-center justify-center mb-4">
          <div className="grid grid-cols-7 gap-0.5">
            {Array.from({ length: 49 }).map((_, i) => (
              <div key={i} className="w-3 h-3 rounded-sm" style={{ background: Math.random() > 0.5 ? '#fff' : 'transparent' }} />
            ))}
          </div>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between font-mono">
            <span className="text-slate-500">Código</span>
            <span className="font-bold text-cyan-700">{plan.reservationCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Pasajeros</span>
            <span className="font-bold">{plan.passengers}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Duración total</span>
            <span className="font-bold">{plan.totalTime}</span>
          </div>
          <div className="flex justify-between text-base border-t border-slate-100 pt-2">
            <span className="font-bold text-slate-800">Total</span>
            <span className="font-extrabold text-emerald-700">S/ {plan.totalFare}</span>
          </div>
        </div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition">
          Cerrar
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [activeTab,    setActiveTab]    = useState('map')
  const [routeFilter,  setRouteFilter]  = useState('all')
  const [mapFocus,     setMapFocus]     = useState('urban')
  const [newReport,    setNewReport]    = useState(null)
  const [passModal,    setPassModal]    = useState(null)
  const [schedules,    setSchedules]    = useState([])
  const [alerts,       setAlerts]       = useState([])
  const [liveCount,    setLiveCount]    = useState(0)
  const { on } = useSocket()

  useEffect(() => {
    schedulesApi.getAll().then(r => setSchedules(r.data.data)).catch(() => {})
  }, [])

  // Live vehicle count
  useEffect(() => {
    const off = on('vehicle:update', () => setLiveCount(c => c + 1))
    return off
  }, [on])

  // Geofence alert toast
  useEffect(() => {
    const off = on('geofence:alert', a => {
      setAlerts(prev => [a, ...prev].slice(0, 3))
      setTimeout(() => setAlerts(prev => prev.filter(x => x.id !== a.id)), 6000)
    })
    return off
  }, [on])

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      {/* ── TOP NAVBAR ───────────────────────── */}
      <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="bg-cyan-500 text-slate-900 font-black text-sm px-2 py-0.5 rounded-lg select-none">TR360</div>
              <div className="hidden sm:block">
                <p className="text-white font-bold text-sm leading-none">TitiRuta 360</p>
                <p className="text-slate-400 text-[11px]">Movilidad Inteligente · Región Puno</p>
              </div>
            </div>
            {/* Live status */}
            <div className="flex items-center gap-3">
              <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                GPS LIVE
              </span>
              <LiveClock />
            </div>
          </div>
        </div>
      </nav>

      {/* ── GEOFENCE ALERTS (floating) ────────── */}
      <div className="fixed top-16 right-4 z-50 space-y-2 max-w-xs">
        {alerts.map(a => (
          <div key={a.id} className="bg-red-900 text-white text-xs px-3 py-2 rounded-xl shadow-xl animate-slide-in flex items-start gap-2">
            <span>🚨</span>
            <div>
              <p className="font-bold">{a.plate} — Desviación de Ruta</p>
              <p className="text-red-300 text-[10px] mt-0.5">{a.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── PASS MODAL ──────────────────────── */}
      <PassModal plan={passModal} onClose={() => setPassModal(null)} />

      {/* ── MAIN CONTENT ─────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Hero strip */}
        <div className="bg-gradient-to-r from-slate-900 via-cyan-900 to-slate-900 rounded-2xl px-6 py-4 flex flex-wrap gap-4 items-center justify-between shadow-lg">
          <div>
            <h1 className="text-white font-extrabold text-lg">Sistema de Movilidad Intermodal</h1>
            <p className="text-cyan-300 text-xs mt-0.5">Corredores Urbanos · Lanzadera Aeropuerto · Rutas Lacustres · Circuitos Turísticos</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { l: '🛰️ GPS Tiempo Real',   sub: '94% flota activa' },
              { l: '⚖️ Tarifa Protegida',   sub: 'Ord. 106-2026' },
              { l: '🌊 Alerta Hídrica',      sub: 'Titicaca -0.42m' },
            ].map(b => (
              <div key={b.l} className="text-center bg-white/10 backdrop-blur-sm px-3 py-2 rounded-xl min-w-[110px]">
                <p className="text-white text-xs font-bold">{b.l}</p>
                <p className="text-cyan-300 text-[10px]">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── TABS ───────────────────────────── */}
        <div className="flex gap-1.5 flex-wrap">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === t.id
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-cyan-300 hover:text-cyan-700'
              }`}
            >
              {t.label}
              <span className={`block text-[10px] font-normal mt-0.5 ${activeTab === t.id ? 'text-cyan-200' : 'text-slate-400'}`}>
                {t.desc}
              </span>
            </button>
          ))}
        </div>

        {/* ── MAP TAB ─────────────────────────── */}
        {activeTab === 'map' && (
          <div className="space-y-3">
            {/* Filter bar + focus */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 flex flex-wrap gap-3 items-center justify-between">
              <div className="flex gap-2 flex-wrap">
                {ROUTE_FILTERS.map(f => (
                  <button
                    key={f.id}
                    onClick={() => setRouteFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      routeFilter === f.id
                        ? 'text-white border-transparent shadow'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                    style={routeFilter === f.id ? { background: f.color, borderColor: f.color } : {}}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5 text-xs">
                {['urban','lake','regional'].map(z => (
                  <button key={z} onClick={() => setMapFocus(z)}
                    className={`px-2.5 py-1 rounded-lg border font-medium transition ${mapFocus === z ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                    {z === 'urban' ? '🏙️ Puno' : z === 'lake' ? '🌊 Lago' : '🗺️ Regional'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-3">
              {/* Map */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <MapView activeFilter={routeFilter} focus={mapFocus} />
              </div>

              {/* Side panel */}
              <div className="space-y-3">
                <FareCalculator />

                {/* Schedules mini */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                  <h3 className="text-xs font-bold text-slate-900 mb-3">🕐 Próximas Salidas</h3>
                  <div className="space-y-2">
                    {schedules.slice(0, 4).map(s => (
                      <div key={s.id} className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-cyan-700 w-10">{s.departure_time}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 truncate">{s.unit}</p>
                          <p className="text-slate-400 truncate">{s.corridor}</p>
                        </div>
                        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          s.available_seats <= 3 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>{s.available_seats} lib.</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── INTERMODAL TAB ──────────────────── */}
        {activeTab === 'intermodal' && (
          <IntermodalPlanner onPassGenerated={setPassModal} />
        )}

        {/* ── CITIZEN TAB ─────────────────────── */}
        {activeTab === 'citizen' && (
          <div className="max-w-lg mx-auto">
            <CitizenReport onNewReport={r => { setNewReport(r); setActiveTab('dashboard') }} />
          </div>
        )}

        {/* ── DASHBOARD TAB ───────────────────── */}
        {activeTab === 'dashboard' && (
          <MunicipalDashboard newReportProp={newReport} />
        )}

        {/* ── FOOTER ─────────────────────────── */}
        <footer className="text-center py-4 text-[11px] text-slate-400 border-t border-slate-200">
          TitiRuta 360 · Movilidad Inteligente Región Puno · Concurso Vibe Coding 2026
          <span className="mx-2">·</span>
          Ord. Municipal 106-2026 · Indecopi · DIRCETUR Puno
        </footer>
      </div>
    </div>
  )
}
