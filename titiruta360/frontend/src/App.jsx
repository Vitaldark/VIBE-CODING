import { useState, useEffect, useRef } from 'react'
import { useSocket } from './hooks/useSocket'
import CitizenTab from './components/CitizenTab'
import IntermodalTab from './components/IntermodalTab'
import DashboardTab from './components/DashboardTab'
import ArchitectureModal from './components/ArchitectureModal'

const LAKE_LEVEL = '-0.42m'

export default function App() {
  const [tab,          setTab]          = useState(0)
  const [alertCount,   setAlertCount]   = useState(2)
  const [showArch,     setShowArch]     = useState(false)
  const [demoAlert,    setDemoAlert]    = useState(null)
  const [newReport,    setNewReport]    = useState(null)
  const [gpsStatus,    setGpsStatus]    = useState('Telemetría GPS Activa')
  const [gpsBlink,     setGpsBlink]     = useState(true)
  const { on }                          = useSocket()

  // Blink GPS dot
  useEffect(() => {
    const t = setInterval(() => setGpsBlink(b => !b), 900)
    return () => clearInterval(t)
  }, [])

  // Geofence alerts increment badge
  useEffect(() => {
    const off = on('geofence:alert', () => {
      if (tab !== 2) setAlertCount(c => c + 1)
    })
    return off
  }, [on, tab])

  // Citizen report → pass to dashboard
  function handleNewReport(rep) {
    setAlertCount(c => c + 1)
    setNewReport(rep)
  }

  function handleTabChange(idx) {
    setTab(idx)
    if (idx === 2) setAlertCount(0)
  }

  function simulateDemoAlert() {
    setDemoAlert({
      type:    'NIVEL_TITICACA_ALTO',
      message: '🚨 ALERTA HÍDRICA: Nivel Titicaca bajó a -0.57m — Muelle flotante reposicionado. Lancheros en espera.',
      plate:   'LP-2048-M',
      time:    new Date().toLocaleTimeString('es-PE'),
    })
    setTimeout(() => setDemoAlert(null), 7000)
  }

  const TABS = [
    { label: '1. App Ciudadano & Turista',    icon: '🧭' },
    { label: '2. Corredor Intermodal & Titicaca', icon: '🔗' },
    { label: '3. Centro de Control Municipal',   icon: '🏛️', badge: alertCount },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#f1f5f9', fontFamily:"'Inter','Segoe UI',sans-serif" }}>

      {/* ═══════════ HEADER ═══════════ */}
      <header style={{ background:'linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#164e63 100%)', borderBottom:'1px solid rgba(255,255,255,.08)', padding:'0 24px', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ maxWidth:1300, margin:'0 auto', display:'flex', alignItems:'center', gap:20, height:60 }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:12, flexShrink:0 }}>
            <div style={{ width:38, height:38, borderRadius:10, background:'linear-gradient(135deg,#0891b2,#06b6d4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0, boxShadow:'0 2px 10px rgba(8,145,178,.4)' }}>
              🛰️
            </div>
            <div>
              <p style={{ color:'#fff', fontWeight:900, fontSize:16, letterSpacing:.5, lineHeight:1 }}>TitiRuta 360</p>
              <p style={{ color:'#67e8f9', fontSize:9, fontWeight:600, marginTop:1, letterSpacing:.5, lineHeight:1 }}>| Región Puno</p>
            </div>
          </div>

          <div style={{ width:1, height:28, background:'rgba(255,255,255,.12)', flexShrink:0 }} />
          <p style={{ color:'#94a3b8', fontSize:11, flexShrink:0 }}>Sistema Integrado de Movilidad Intermodal & Fiscalización Inteligente</p>

          {/* NAV TABS */}
          <nav style={{ display:'flex', gap:4, flex:1, justifyContent:'center' }}>
            {TABS.map((t, i) => (
              <button key={i} onClick={() => handleTabChange(i)} style={{
                padding:'0 18px', height:60, border:'none', cursor:'pointer', fontWeight:700, fontSize:12, position:'relative',
                background: tab === i ? 'rgba(8,145,178,.25)' : 'transparent',
                color: tab === i ? '#67e8f9' : '#94a3b8',
                borderBottom: tab === i ? '3px solid #0891b2' : '3px solid transparent',
                transition:'all .2s', display:'flex', alignItems:'center', gap:6,
              }}>
                <span style={{ fontSize:14 }}>{t.icon}</span>
                <span>{t.label}</span>
                {t.badge > 0 && (
                  <span style={{ background:'#dc2626', color:'#fff', borderRadius:20, fontSize:10, fontWeight:800, padding:'1px 7px', minWidth:18, textAlign:'center' }}>
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* STATUS */}
          <div style={{ display:'flex', alignItems:'center', gap:16, flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background: gpsBlink ? '#10b981' : '#064e3b', transition:'background .4s', boxShadow: gpsBlink ? '0 0 6px #10b981' : 'none' }} />
              <span style={{ fontSize:11, color:'#94a3b8', fontWeight:600 }}>{gpsStatus}</span>
            </div>
            <div style={{ background:'rgba(8,145,178,.15)', border:'1px solid rgba(8,145,178,.3)', borderRadius:8, padding:'4px 10px' }}>
              <span style={{ fontSize:10, color:'#67e8f9', fontWeight:700 }}>Nivel Titicaca: {LAKE_LEVEL}</span>
            </div>
            <button onClick={() => setShowArch(true)} style={{ background:'rgba(255,255,255,.08)', border:'1px solid rgba(255,255,255,.15)', color:'#e2e8f0', borderRadius:10, padding:'7px 14px', cursor:'pointer', fontSize:11, fontWeight:700, whiteSpace:'nowrap' }}>
              📐 Sustentación & Arquitectura
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════ CONTENT ═══════════ */}
      <main style={{ maxWidth:1300, margin:'0 auto', padding:20 }}>
        {tab === 0 && <CitizenTab onNewReport={handleNewReport} />}
        {tab === 1 && <IntermodalTab />}
        {tab === 2 && <DashboardTab newReportProp={newReport} />}
      </main>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer style={{ background:'#0f172a', borderTop:'1px solid rgba(255,255,255,.06)', padding:'12px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12, position:'sticky', bottom:0 }}>
        <div>
          <p style={{ color:'#e2e8f0', fontWeight:700, fontSize:12 }}>TitiRuta 360 — Plataforma de Movilidad Inteligente & Fiscalización Regional (Puno, Perú)</p>
          <p style={{ color:'#64748b', fontSize:10, marginTop:2 }}>Prototipo Funcional Ingeniería de Sistemas · Integración Ordenanza 106-2026, Indecopi, DIRCETUR & Muelle Titicaca</p>
        </div>
        <button onClick={simulateDemoAlert} style={{ background:'linear-gradient(135deg,#d97706,#f59e0b)', color:'#0f172a', border:'none', borderRadius:12, padding:'10px 18px', cursor:'pointer', fontWeight:800, fontSize:12, display:'flex', alignItems:'center', gap:6, boxShadow:'0 4px 14px rgba(217,119,6,.35)' }}>
          ⚡ Modo Demo Hackathon: Simular Alerta Alto Puno
        </button>
      </footer>

      {/* ═══════════ DEMO ALERT ═══════════ */}
      {demoAlert && (
        <div style={{ position:'fixed', bottom:70, left:'50%', transform:'translateX(-50%)', background:'#7f1d1d', color:'#fff', borderRadius:14, padding:'14px 24px', maxWidth:600, width:'90%', boxShadow:'0 8px 32px rgba(0,0,0,.35)', zIndex:999, animation:'slideUp .4s ease', display:'flex', alignItems:'flex-start', gap:12 }}>
          <span style={{ fontSize:24, flexShrink:0 }}>🚨</span>
          <div>
            <p style={{ fontWeight:800, fontSize:14, marginBottom:4 }}>{demoAlert.message}</p>
            <p style={{ fontSize:11, color:'#fca5a5' }}>Unidad: {demoAlert.plate} · {demoAlert.time} · Protocolo GPS AVL activado</p>
          </div>
          <button onClick={() => setDemoAlert(null)} style={{ background:'transparent', border:'none', color:'#fca5a5', cursor:'pointer', fontSize:18, flexShrink:0, marginLeft:'auto' }}>✕</button>
        </div>
      )}

      {/* ═══════════ ARCH MODAL ═══════════ */}
      {showArch && <ArchitectureModal onClose={() => setShowArch(false)} />}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes slideUp { from { opacity:0; transform:translateX(-50%) translateY(20px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
      `}</style>
    </div>
  )
}
