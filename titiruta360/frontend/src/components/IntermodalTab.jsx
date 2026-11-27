import { useState, useEffect, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { schedulesApi } from '../api/client'

export default function IntermodalTab({ onPassGenerated }) {
  const [origin, setOrigin] = useState('airport')
  const [dest, setDest] = useState('uros')
  const [pax, setPax] = useState(2)
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [schedules, setSchedules] = useState([])
  const [reservedSeats, setReservedSeats] = useState({})
  const [showQR, setShowQR] = useState(false)
  const passRef = useRef(null)

  const ORIGINS = [
    { id: 'airport',  label: 'Aeropuerto Inca Manco Cápac (Juliaca)' },
    { id: 'terminal', label: 'Terminal Terrestre Puno' },
    { id: 'plaza',    label: 'Plaza de Armas Puno' },
  ]
  const DESTINATIONS = [
    { id: 'uros',       label: 'Islas Flotantes de los Uros' },
    { id: 'sillustani', label: 'Complejo Arqueológico Sillustani' },
    { id: 'chucuito',   label: 'Chucuito — Templo de la Fertilidad' },
    { id: 'capachica',  label: 'Península de Capachica / Llachón' },
  ]
  const MODE_ICON = { shuttle:'🚐', bus:'🚌', boat:'⛵', van:'🚐', walk:'🚶', foot:'🚶' }

  useEffect(() => {
    schedulesApi.getAll().then(r => setSchedules(r.data.data)).catch(() => {})
    // Auto-calculate on load
    handlePlan(null, 'airport', 'uros', 2)
  }, [])

  async function handlePlan(e, o = origin, d = dest, p = pax) {
    e?.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`/api/intermodal/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin: o, destination: d, passengers: p })
      })
      const data = await res.json()
      if (data.success) setPlan(data.data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function exportPDF() {
    if (!passRef.current) return
    const canvas = await html2canvas(passRef.current, { scale: 2, useCORS: true })
    const img = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
    pdf.addImage(img, 'PNG', 10, 10, 138, (canvas.height / canvas.width) * 138)
    pdf.save(`TitiRuta360_Pase_${plan.reservationCode}.pdf`)
  }

  function handleReserve(id) {
    setReservedSeats(prev => ({ ...prev, [id]: true }))
  }

  const qrPayload = plan ? JSON.stringify({
    code: plan.reservationCode,
    from: plan.origin,
    to: plan.destination,
    pax: plan.passengers,
    fare: plan.totalFare,
    system: 'TitiRuta360-Puno'
  }) : ''

  return (
    <div style={{ padding: '0' }}>
      {/* ── PLANNER FORM ────────────────────── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: '20px 24px', marginBottom: 16 }}>
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0e7490', background: '#ecfeff', padding: '3px 10px', borderRadius: 20, border: '1px solid #a5f3fc', textTransform: 'uppercase', letterSpacing: 1 }}>
            🔗 Itinerario Sincronizado Óptimo
          </span>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>Corredor Intermodal & Titicaca</h2>
          <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>Conecta tu vuelo en Juliaca con el Lago y los circuitos arqueológicos.</p>
        </div>

        <form onSubmit={e => { setOrigin(e.target.origin.value); setDest(e.target.dest.value); setPax(Number(e.target.pax.value)); handlePlan(e, e.target.origin.value, e.target.dest.value, Number(e.target.pax.value)) }}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 160px 160px', gap: 10, alignItems: 'end' }}>
          <div>
            <label style={labelStyle}>Punto de Origen</label>
            <select name="origin" defaultValue={origin} style={selectStyle}>
              {ORIGINS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Destino Turístico / Circuito</label>
            <select name="dest" defaultValue={dest} style={selectStyle}>
              {DESTINATIONS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Pasajeros</label>
            <select name="pax" defaultValue={pax} style={selectStyle}>
              {[1,2,3,4].map(n => <option key={n} value={n}>{n} Pasajero{n>1?'s':''}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} style={{ padding: '10px 0', borderRadius: 12, background: '#0891b2', color: '#fff', fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {loading ? '⏳' : '🧭'} {loading ? 'Calculando...' : 'Calcular Ruta'}
          </button>
        </form>
      </div>

      {/* ── PLAN RESULT ─────────────────────── */}
      {plan && (
        <div ref={passRef} style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 24, marginBottom: 16 }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#059669', background: '#ecfdf5', padding: '3px 10px', borderRadius: 20, border: '1px solid #a7f3d0' }}>
                ITINERARIO SINCRONIZADO ÓPTIMO
              </span>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', marginTop: 8 }}>
                {ORIGINS.find(o => o.id === plan.origin)?.label} → {DESTINATIONS.find(d => d.id === plan.destination)?.label}
              </h3>
            </div>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 11, color: '#94a3b8' }}>Tiempo Total</p>
                <p style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{plan.totalTime}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 11, color: '#94a3b8' }}>Costo Unificado ({plan.passengers} pax)</p>
                <p style={{ fontSize: 28, fontWeight: 900, color: '#0891b2' }}>S/ {plan.totalFare}</p>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {plan.steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#0891b2', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                  {String(i+1).padStart(2,'0')}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                      {MODE_ICON[s.mode] || '🚌'} {s.label}
                    </p>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: '#64748b' }}>⏱ {s.time}</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: s.fare === 0 ? '#059669' : '#0891b2' }}>
                        {s.fare === 0 ? 'Incluido' : `S/ ${s.fare.toFixed(2)} / pax`}
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{s.detail}</p>
                  {s.note && <p style={{ fontSize: 11, color: '#d97706', marginTop: 3 }}>📌 {s.note}</p>}
                  <span style={{ fontSize: 11, color: '#64748b' }}>Salida: <strong style={{ color: '#0891b2', fontFamily: 'monospace' }}>{s.departure}</strong></span>
                </div>
              </div>
            ))}
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>* Incluye garantía de transbordo y tarifa plana sin recargos informales.</p>
          </div>

          {/* QR + Actions */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', padding: '16px 20px', background: 'linear-gradient(135deg, #0f172a 0%, #164e63 100%)', borderRadius: 12, color: '#fff' }}>
            <QRCodeSVG
              value={qrPayload}
              size={80}
              bgColor="transparent"
              fgColor="#ffffff"
              level="M"
            />
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 11, color: '#67e8f9', fontWeight: 700 }}>PASE ÚNICO INTERMODAL — TitiRuta 360</p>
              <p style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 900, letterSpacing: 2 }}>{plan.reservationCode}</p>
              <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Válido para {plan.passengers} pasajero{plan.passengers>1?'s':''} · S/ {plan.farePerPerson} c/u</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button onClick={exportPDF} style={{ padding: '10px 20px', borderRadius: 10, background: '#0891b2', color: '#fff', fontWeight: 700, fontSize: 12, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                📄 Exportar PDF
              </button>
              <button onClick={() => setShowQR(true)} style={{ padding: '10px 20px', borderRadius: 10, background: 'rgba(255,255,255,.1)', color: '#fff', fontWeight: 700, fontSize: 12, border: '1px solid rgba(255,255,255,.2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                📱 Ver QR Grande
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── QR MODAL ─────────────────────── */}
      {showQR && plan && (
        <div onClick={() => setShowQR(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, backdropFilter: 'blur(4px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, padding: 32, maxWidth: 320, width: '90%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,.3)' }}>
            <p style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>TitiRuta 360 · Región Puno</p>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 16 }}>🎫 Pase Único Intermodal</h3>
            <div style={{ display: 'inline-block', background: '#f1f5f9', padding: 16, borderRadius: 16 }}>
              <QRCodeSVG value={qrPayload} size={200} level="H" />
            </div>
            <p style={{ fontFamily: 'monospace', fontWeight: 900, fontSize: 18, color: '#0891b2', marginTop: 16, letterSpacing: 2 }}>{plan.reservationCode}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginTop: 12, padding: '12px 0', borderTop: '1px solid #f1f5f9' }}>
              <span style={{ color: '#64748b' }}>Pasajeros</span><strong>{plan.passengers}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700 }}>
              <span>Total</span><span style={{ color: '#059669' }}>S/ {plan.totalFare}</span>
            </div>
            <button onClick={() => setShowQR(false)} style={{ marginTop: 16, width: '100%', padding: '12px 0', borderRadius: 12, background: '#0f172a', color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer' }}>Cerrar</button>
          </div>
        </div>
      )}

      {/* ── DEPARTURE BOARD ──────────────── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Tablero de Salidas Sincronizadas — Puerto Flotante & Lanzaderas</h3>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Disponibilidad de asientos en tiempo real y sincronización aérea/lacustre</p>
          </div>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#0891b2', background: '#ecfeff', padding: '4px 12px', borderRadius: 20, border: '1px solid #a5f3fc' }}>
            Boletería Única Digital Activa
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#94a3b8', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                {['Unidad / Embarcación', 'Corredor Intermodal', 'Salida', 'Sincronización', 'Tarifa Oficial', 'Cupos Libres', 'Acción'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {schedules.map(s => {
                const reserved = reservedSeats[s.id]
                const low = s.available_seats <= 3
                return (
                  <tr key={s.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>{s.unit}</td>
                    <td style={{ padding: '12px 16px', color: '#475569' }}>{s.corridor}</td>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#0891b2', fontSize: 15 }}>{s.departure_time}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#fef9c3', color: '#92400e', fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 6 }}>{s.sync_info}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0f172a' }}>S/ {Number(s.fare_amount).toFixed(2)}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontWeight: 700, color: low ? '#dc2626' : '#059669', fontSize: 14 }}>
                        {reserved ? (s.available_seats - 1) : s.available_seats} {reserved ? 'asientos' : 'asientos'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        onClick={() => handleReserve(s.id)}
                        disabled={reserved || s.available_seats === 0}
                        style={{
                          padding: '8px 16px', borderRadius: 8, border: 'none', cursor: reserved ? 'default' : 'pointer',
                          fontWeight: 700, fontSize: 12,
                          background: reserved ? '#d1fae5' : '#0891b2',
                          color: reserved ? '#059669' : '#fff'
                        }}
                      >
                        {reserved ? '✓ Reservado' : 'Reservar Cupo'}
                      </button>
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

const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }
const selectStyle = { width: '100%', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', padding: '10px 12px', fontSize: 13, fontFamily: 'Inter, sans-serif', outline: 'none', color: '#0f172a' }
