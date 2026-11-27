import { useState, useEffect } from 'react'
import { dashboardApi, reportsApi } from '../api/client'
import { useSocket } from '../hooks/useSocket'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts'

const STATUS_STYLE = {
  'Pendiente':    { bg: '#fffbeb', color: '#92400e', border: '#fde68a' },
  'En Revisión':  { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  'Acta Emitida': { bg: '#ecfdf5', color: '#065f46', border: '#a7f3d0' },
  'Archivado':    { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' },
}

export default function DashboardTab({ newReportProp }) {
  const [stats,   setStats]   = useState(null)
  const [reports, setReports] = useState([])
  const [filter,  setFilter]  = useState('all')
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

  useEffect(() => {
    if (newReportProp) setReports(prev => [newReportProp, ...prev])
  }, [newReportProp])

  useEffect(() => {
    const off = on('geofence:alert', a => setAlerts(prev => [a, ...prev].slice(0, 5)))
    return off
  }, [on])

  async function handleEmitActa(id) {
    try {
      await reportsApi.updateStatus(id, 'Acta Emitida')
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'Acta Emitida' } : r))
    } catch (e) { console.error(e) }
  }

  async function handleSendAlert(company) {
    // Simulated — in production would call a notification API
    alert(`✅ Alerta enviada a: ${company}\nProtocolo GTFS-RT / GPS AVL activado.`)
  }

  const filtered = filter === 'all' ? reports : reports.filter(r => r.status === filter)

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <p style={{ color: '#94a3b8', fontSize: 14 }}>Cargando Centro de Control...</p>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* ── KPI CARDS ─────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { icon: '🛰️', label: 'Unidades Monitoreadas GPS', value: `${stats?.vehicles?.coverage ?? '—'}`, sub: `${stats?.vehicles?.transmitting ?? 0} / ${stats?.vehicles?.total ?? 0} unidades transmitiendo`, grad: 'linear-gradient(135deg,#2563eb,#0891b2)' },
          { icon: '📍', label: 'Cumplimiento Ruta Periférica', value: `${stats?.peripheralCompliance ?? '—'}%`, sub: 'Cobertura Alto Puno & Salcedo', grad: 'linear-gradient(135deg,#059669,#0d9488)' },
          { icon: '📋', label: 'Denuncias Ciudadanas Hoy', value: stats?.reports?.total ?? 0, sub: `${stats?.reports?.pending ?? 0} pendientes de acta`, grad: 'linear-gradient(135deg,#d97706,#f59e0b)' },
          { icon: '⏱️', label: 'Tiempo Promedio de Viaje', value: stats?.travelTimeImprovement ?? '—', sub: 'Optimizado en eje Av. La Torre / Sol', grad: 'linear-gradient(135deg,#7c3aed,#a855f7)' },
        ].map(k => (
          <div key={k.label} style={{ background: k.grad, borderRadius: 16, padding: '16px 20px', color: '#fff', boxShadow: '0 4px 16px rgba(0,0,0,.12)' }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{k.icon}</div>
            <p style={{ fontSize: 11, opacity: 0.85, fontWeight: 600, marginBottom: 2 }}>{k.label}</p>
            <p style={{ fontSize: 32, fontWeight: 900, fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>{k.value}</p>
            <p style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>{k.sub}</p>
          </div>
        ))}
      </div>

      {/* ── LAKE ALERT ─────────────────────── */}
      {stats?.lakeTiticaca && (
        <div style={{ background: 'linear-gradient(135deg,#0f172a,#164e63)', borderRadius: 16, padding: '14px 24px', display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', color: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,.2)' }}>
          <span style={{ fontSize: 28 }}>🌊</span>
          <div>
            <p style={{ fontWeight: 700, fontSize: 14 }}>Nivel Lago Titicaca — Alerta Hídrica Activa</p>
            <p style={{ fontSize: 11, color: '#67e8f9', marginTop: 2 }}>
              Nivel actual: <strong>{stats.lakeTiticaca.level}</strong> &nbsp;|&nbsp; Déficit: <strong>{stats.lakeTiticaca.deficit}</strong> &nbsp;|&nbsp; Canal calado: <strong>{stats.lakeTiticaca.canalCalado}</strong>
            </p>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <p style={{ fontSize: 11, color: '#94a3b8' }}>Estado Muelle Flotante</p>
            <p style={{ fontWeight: 700, fontSize: 13, color: '#34d399' }}>{stats.lakeTiticaca.muelleStatus}</p>
          </div>
        </div>
      )}

      {/* ── GEOFENCE ALERTS ───────────────── */}
      {alerts.length > 0 && (
        <div style={{ background: '#7f1d1d', borderRadius: 14, padding: '12px 20px' }}>
          <p style={{ color: '#fca5a5', fontWeight: 700, fontSize: 13, marginBottom: 8 }}>🚨 Alertas Geocerca en Tiempo Real</p>
          {alerts.map(a => (
            <div key={a.id} style={{ background: 'rgba(255,255,255,.08)', borderRadius: 8, padding: '8px 12px', marginBottom: 6, fontSize: 12, color: '#fff', display: 'flex', gap: 8 }}>
              <span>⚠️</span>
              <div><strong>{a.plate}</strong> — {a.description} <span style={{ color: '#fca5a5', marginLeft: 8 }}>{new Date(a.timestamp).toLocaleTimeString('es-PE')}</span></div>
            </div>
          ))}
        </div>
      )}

      {/* ── CHARTS ROW ────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Demand chart */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Demanda Horaria Urbano vs. Turístico</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={stats?.demandHourly || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="hour" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="urban"   stroke="#2563eb" strokeWidth={2} dot={false} name="Urbano (Puno)" />
              <Line type="monotone" dataKey="tourist" stroke="#0891b2" strokeWidth={2} dot={false} name="Corredor Turístico" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Infractions bar chart */}
        <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>Incidencias Reportadas por Tipo</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats?.byType?.map(t => ({ name: t.type.split('(')[0].split('>')[0].trim().substring(0,18), count: t.count })) || []} barSize={28}>
              <XAxis dataKey="name" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="count" fill="#f59e0b" radius={[4,4,0,0]} name="Incidencias" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── FLEET TELEMETRY ───────────────── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Telemetría de Flota y Adherencia a Ruta</h3>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Control de cumplimiento de paraderos y recorrido completo</p>
          </div>
          <div style={{ display: 'flex', gap: 8, fontSize: 11, color: '#94a3b8' }}>
            <span>Protocolo GTFS-RT / GPS AVL</span>
            <span style={{ color: '#059669', fontWeight: 700 }}>Latencia promedio: 1.1s</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {stats?.fleetStats?.map(f => (
            <div key={f.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{f.name}</p>
                  <p style={{ fontSize: 11, color: '#94a3b8' }}>GPS: {f.gpsSignal === '100%' ? '✨ Óptima' : f.gpsSignal === '98%' ? '👍 Óptima' : '⚡ Estable'} ({f.gpsSignal}) · Flota: {f.activeUnits}</p>
                </div>
                <button onClick={() => handleSendAlert(f.name)} style={{ padding: '6px 14px', borderRadius: 8, background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a', fontWeight: 700, fontSize: 11, cursor: 'pointer' }}>
                  Enviar Alerta a Unidad
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, background: '#f1f5f9', borderRadius: 20, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${f.adherence}%`, height: '100%', background: f.color, borderRadius: 20, transition: 'width .7s ease' }} />
                </div>
                <span style={{ fontWeight: 800, fontSize: 15, color: f.color, minWidth: 42, textAlign: 'right' }}>{f.adherence}%</span>
              </div>
              <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>Adherencia a Ruta Oficial</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── REPORTS TABLE ─────────────────── */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Bandeja en Vivo de Fiscalización e Infracciones (Ord. 106-2026)</h3>
            <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Sincronizado con denuncias ciudadanas y alertas automáticas de geocerca GPS</p>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#dc2626', background: '#fef2f2', padding: '3px 10px', borderRadius: 20, border: '1px solid #fca5a5' }}>En Vivo</span>
            {['all','Pendiente','Acta Emitida'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '6px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700,
                background: filter === f ? '#0f172a' : '#f1f5f9',
                color: filter === f ? '#fff' : '#475569',
              }}>
                {f === 'all' ? 'Todas' : f}
              </button>
            ))}
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#f8fafc', color: '#94a3b8', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                {['Ticket ID','Hora','Placa','Ruta / Empresa','Tipo de Infracción','Estado','Fiscalización'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const st = STATUS_STYLE[r.status] || STATUS_STYLE['Archivado']
                return (
                  <tr key={r.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontWeight: 700, color: '#0891b2' }}>{r.ticket_id}</td>
                    <td style={{ padding: '12px 16px', color: '#64748b', whiteSpace: 'nowrap' }}>{String(r.timestamp || '').slice(11,16) || '--:--'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: '#0f172a', color: '#fff', fontFamily: 'monospace', fontWeight: 700, fontSize: 12, padding: '3px 8px', borderRadius: 6 }}>{r.plate}</span>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#334155' }}>{r.route} · {r.company}</td>
                    <td style={{ padding: '12px 16px', color: '#334155', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.infraction_type}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}`, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>
                        {r.status === 'Acta Emitida' ? '✅ ' : ''}{r.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {r.status === 'Pendiente' ? (
                        <button onClick={() => handleEmitActa(r.id)} style={{ padding: '6px 14px', borderRadius: 8, background: '#059669', color: '#fff', fontWeight: 700, fontSize: 11, border: 'none', cursor: 'pointer' }}>
                          Emitir Acta
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>Sanción Notificada</span>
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
