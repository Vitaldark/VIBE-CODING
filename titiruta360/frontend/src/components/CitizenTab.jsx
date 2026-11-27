import { useState, useEffect } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { faresApi, reportsApi, vehiclesApi } from '../api/client'
import { useSocket } from '../hooks/useSocket'
import MapView from './MapView'

const ROUTE_FILTERS = [
  { id: 'all',  label: 'Todas',    color: '#64748b' },
  { id: 'L18',  label: 'L18 · Troncal', color: '#2563eb' },
  { id: 'L22',  label: 'L22 · Eje Muelle', color: '#16a34a' },
  { id: 'AERO', label: 'Lanzadera AERO', color: '#d97706' },
  { id: 'LAKE', label: 'Canal Lacustre', color: '#0891b2' },
]

const PASS_TYPES = [
  { id: 'adult',      label: 'Adulto Urbano (S/ 1.00)' },
  { id: 'university', label: 'Universitario / Instituto (Medio Pasaje)' },
  { id: 'school',     label: 'Escolar — Educación Básica (Medio Pasaje)' },
]

const ROUTES_FARE = [
  { id: 'L18',  label: 'Línea 18 (Alto Puno – Centro – Salcedo)' },
  { id: 'L22',  label: 'Línea 22 (Terminal Terrestre – Puerto Muelle)' },
  { id: 'AERO', label: 'Lanzadera Aeropuerto Juliaca → Puno' },
  { id: 'LAKE', label: 'Lancha Turística (Muelle → Islas Uros)' },
]

const INFRACTIONS = [
  'Cobro excesivo > S/ 1.00',
  'Recorte de ruta (no sube a Alto Puno/Salcedo)',
  'Negativa de medio pasaje',
  'Exceso de velocidad / Conducción temeraria',
  'Unidad sin GPS activo / señal perdida',
]

const ACTIVE_PLATES = ['Z4B-782','X2M-419','A9K-105','V3T-890','Z9P-312','LP-2048-M']

export default function CitizenTab({ onNewReport }) {
  const [routeFilter, setRouteFilter] = useState('all')
  const [mapFocus, setMapFocus] = useState('urban')

  // Fare calculator state
  const [fareRoute,   setFareRoute]   = useState('L18')
  const [passType,    setPassType]    = useState('adult')
  const [fareResult,  setFareResult]  = useState(null)
  const [fareLoading, setFareLoading] = useState(false)

  // Report state
  const [plate,       setPlate]       = useState('')
  const [route,       setRoute]       = useState('Línea 18')
  const [infraction,  setInfraction]  = useState(INFRACTIONS[0])
  const [reportLoading, setReportLoading] = useState(false)
  const [toast,       setToast]       = useState(null)

  // Vehicles for unit list
  const [vehicles, setVehicles] = useState([])
  const { on, emit } = useSocket()

  useEffect(() => {
    vehiclesApi.getAll().then(r => setVehicles(r.data.data)).catch(() => {})
    calcFare('L18', 'adult')
  }, [])

  useEffect(() => {
    const off = on('vehicle:update', v => {
      setVehicles(prev => {
        const idx = prev.findIndex(x => x.id === v.id)
        if (idx === -1) return [...prev, v]
        const next = [...prev]; next[idx] = { ...prev[idx], ...v }; return next
      })
    })
    return off
  }, [on])

  async function calcFare(r = fareRoute, p = passType) {
    setFareLoading(true)
    try {
      const res = await faresApi.calculate(r, p)
      setFareResult(res.data)
    } catch (e) { console.error(e) }
    finally { setFareLoading(false) }
  }

  async function handleReport(e) {
    e.preventDefault()
    if (!plate.trim()) return
    setReportLoading(true)
    try {
      const res = await reportsApi.create({ plate: plate.toUpperCase(), route, infraction_type: infraction })
      const rep = res.data.data
      emit('report:submit', rep)
      onNewReport?.(rep)
      setToast({ ok: true, msg: `✅ Denuncia ${rep.ticket_id} registrada en Centro de Control` })
      setPlate('')
      setTimeout(() => setToast(null), 5000)
    } catch (e) {
      setToast({ ok: false, msg: '❌ Error al registrar. Verifica tu conexión.' })
      setTimeout(() => setToast(null), 3000)
    } finally { setReportLoading(false) }
  }

  const fare = fareResult?.data
  const qrPayload = fare ? `TitiRuta360|TARIFA|${fare.route_id}|${fare.passenger_type}|S/${fare.amount}|ORD-106-2026` : ''

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16, alignItems: 'start' }}>
      {/* ── LEFT: MAP ──────────────────────── */}
      <div>
        {/* Filter bar */}
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '12px 16px', marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ROUTE_FILTERS.map(f => (
              <button key={f.id} onClick={() => setRouteFilter(f.id)} style={{
                padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700,
                background: routeFilter === f.id ? f.color : '#f1f5f9',
                color: routeFilter === f.id ? '#fff' : '#475569',
              }}>{f.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['urban','lake','regional'].map(z => (
              <button key={z} onClick={() => setMapFocus(z)} style={{
                padding: '6px 10px', borderRadius: 8, border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: 11, fontWeight: 600,
                background: mapFocus === z ? '#0f172a' : '#fff',
                color: mapFocus === z ? '#fff' : '#64748b',
              }}>{z === 'urban' ? '🏙️ Puno' : z === 'lake' ? '🌊 Lago' : '🗺️ Regional'}</button>
            ))}
          </div>
        </div>

        {/* Map */}
        <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,.06)', marginBottom: 12 }}>
          <MapView activeFilter={routeFilter} focus={mapFocus} />
        </div>

        {/* Units in transit */}
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Unidades en Tránsito</h4>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>Actualización GPS cada 1.5s</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {vehicles.slice(0, 6).map(v => {
              const colors = { L18:'#2563eb', L22:'#16a34a', AERO:'#d97706', LAKE:'#0891b2' }
              return (
                <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: colors[v.route_code] || '#94a3b8', flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace', color: '#0f172a' }}>{v.plate}</p>
                    <p style={{ fontSize: 10, color: '#94a3b8' }}>{v.type === 'boat' ? 'Lancha Ecológica' : v.type === 'shuttle' ? 'Sprinter Shuttle' : 'Combi'} · {v.route_code}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── RIGHT: FARE CALC + REPORT ─────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* FARE CALCULATOR */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 20 }}>
          <div style={{ marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 10px', borderRadius: 20, border: '1px solid #a7f3d0' }}>✅ Tarifa Protegida</span>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>Calculadora de Tarifa Oficial</h3>
            <p style={{ fontSize: 11, color: '#94a3b8' }}>Ordenanza Municipal 106-2026 · Indecopi</p>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label style={lblStyle}>1. Servicio / Ruta</label>
            <select value={fareRoute} onChange={e => { setFareRoute(e.target.value); calcFare(e.target.value, passType) }} style={selStyle}>
              {ROUTES_FARE.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={lblStyle}>2. Tipo de Pasajero</label>
            <select value={passType} onChange={e => { setPassType(e.target.value); calcFare(fareRoute, e.target.value) }} style={selStyle}>
              {PASS_TYPES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </div>

          {/* Result card */}
          <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', borderRadius: 14, padding: 18, color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: 10, color: '#67e8f9', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Tarifa Legal Vigente</p>
                <p style={{ fontSize: 40, fontWeight: 900, fontFamily: 'JetBrains Mono, monospace', marginTop: 4 }}>
                  {fareLoading ? '...' : `S/ ${Number(fare?.amount || 0).toFixed(2)}`}
                </p>
                <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 4, lineHeight: 1.4 }}>{fare?.legal_basis || ''}</p>
              </div>
              {/* QR code */}
              {fare && !fareLoading && (
                <div style={{ background: '#fff', padding: 8, borderRadius: 10, flexShrink: 0 }}>
                  <QRCodeSVG value={qrPayload} size={72} level="M" />
                  <p style={{ fontSize: 9, fontFamily: 'monospace', color: '#0f172a', textAlign: 'center', marginTop: 4, fontWeight: 700 }}>ORD-106</p>
                </div>
              )}
            </div>
            {fareResult?.overcharge_warning && (
              <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(251,191,36,.1)', borderRadius: 8, border: '1px solid rgba(251,191,36,.2)', fontSize: 11, color: '#fbbf24', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <span>⚠️</span>
                <span>{fareResult.overcharge_warning}</span>
              </div>
            )}
          </div>
        </div>

        {/* CITIZEN REPORT */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 20 }}>
          <div style={{ marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#d97706', background: '#fffbeb', padding: '3px 10px', borderRadius: 20, border: '1px solid #fde68a' }}>📢 Tiempo Real · Sincronizado</span>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>Fiscalización Ciudadana Express</h3>
          </div>
          <form onSubmit={handleReport} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <label style={lblStyle}>Selección Rápida de Unidad Activa</label>
              <select value={plate} onChange={e => setPlate(e.target.value)} style={selStyle}>
                <option value="">— Elegir unidad monitorizada o escribir placa —</option>
                {ACTIVE_PLATES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={lblStyle}>Número de Placa / Matrícula *</label>
              <input required value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} placeholder="EJ. Z4B-782"
                style={{ ...selStyle, fontFamily: 'monospace', fontWeight: 700, fontSize: 15, color: '#0f172a', textTransform: 'uppercase' }} />
            </div>
            <div>
              <label style={lblStyle}>Tipo de Infracción *</label>
              <select value={infraction} onChange={e => setInfraction(e.target.value)} style={selStyle}>
                {INFRACTIONS.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <button type="submit" disabled={reportLoading} style={{ padding: '12px 0', borderRadius: 12, background: '#0891b2', color: '#fff', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: reportLoading ? 0.6 : 1 }}>
              {reportLoading ? '⏳ Registrando...' : '📤 Registrar Denuncia en Centro de Control'}
            </button>
          </form>
          {toast && (
            <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: toast.ok ? '#ecfdf5' : '#fef2f2', color: toast.ok ? '#065f46' : '#991b1b', border: `1px solid ${toast.ok ? '#a7f3d0' : '#fca5a5'}`, fontSize: 12, fontWeight: 600 }}>
              {toast.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const lblStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }
const selStyle = { width: '100%', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', padding: '10px 12px', fontSize: 12, fontFamily: 'Inter, sans-serif', outline: 'none', color: '#0f172a' }
