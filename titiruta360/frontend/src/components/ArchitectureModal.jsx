export default function ArchitectureModal({ onClose }) {
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.75)', backdropFilter:'blur(6px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:'#fff', borderRadius:24, maxWidth:900, width:'100%', maxHeight:'90vh', overflow:'auto', boxShadow:'0 32px 80px rgba(0,0,0,.35)' }}>
        {/* Header */}
        <div style={{ background:'linear-gradient(135deg,#0f172a 0%,#164e63 100%)', borderRadius:'24px 24px 0 0', padding:'24px 32px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <p style={{ color:'#67e8f9', fontSize:11, fontWeight:700, letterSpacing:1, textTransform:'uppercase' }}>TitiRuta 360 · Concurso Vibe Coding 2026</p>
            <h2 style={{ color:'#fff', fontSize:22, fontWeight:900, marginTop:4 }}>Sustentación & Arquitectura del Sistema</h2>
            <p style={{ color:'#94a3b8', fontSize:12, marginTop:4 }}>Solución Full-Stack para la Problemática de Transporte — Región Puno, Perú</p>
          </div>
          <button onClick={onClose} style={{ background:'rgba(255,255,255,.1)', border:'1px solid rgba(255,255,255,.2)', color:'#fff', borderRadius:10, padding:'8px 16px', cursor:'pointer', fontWeight:700, fontSize:13 }}>✕ Cerrar</button>
        </div>

        <div style={{ padding:'28px 32px', display:'flex', flexDirection:'column', gap:28 }}>

          {/* Problem */}
          <Section title="🔴 Problemática (Ord. 106-2026 · Indecopi · Titicaca)" color="#dc2626" bg="#fef2f2" border="#fca5a5">
            <Grid cols={2}>
              <Card icon="💰" title="Cobro informal S/ 1.50" text="Tarifa no aprobada por la MPP. La ordenanza fija S/ 1.00 plano en toda la red urbana. Indecopi acumula multas no ejecutadas." />
              <Card icon="🗺️" title="Recorte de ruta periférica" text="Unidades no suben a Alto Puno ni Salcedo (zonas de menor rentabilidad). Incumplimiento del itinerario oficial con GPS apagado." />
              <Card icon="🎓" title="Negativa de medio pasaje" text="Choferes cobran tarifa completa a universitarios e escolares, violando el Art. 29 de la Ley de Protección al Consumidor (Indecopi)." />
              <Card icon="🌊" title="Déficit hídrico Titicaca (-0.42m)" text="Nivel en 3,809.58 msnm. El muelle original quedó fuera de servicio. Se requiere muelle flotante modular de 200m y canal navegable señalizado." />
            </Grid>
          </Section>

          {/* Solution */}
          <Section title="🟢 Solución: TitiRuta 360 — 4 Módulos Integrados" color="#059669" bg="#ecfdf5" border="#a7f3d0">
            <Grid cols={2}>
              <Card icon="🛰️" title="Módulo 1 · GPS AVL en Tiempo Real" text="Socket.io emite posición cada 1.5s. Geocercas automáticas detectan desvíos. Backend Node.js + SQLite + Express REST API." accent="#2563eb"/>
              <Card icon="⚖️" title="Módulo 2 · Calculadora Tarifa Legal" text="API /fares/calculate retorna tarifa vigente según ruta y tipo de pasajero. QR de verificación ciudadana. Protege al consumidor." accent="#059669"/>
              <Card icon="🔗" title="Módulo 3 · Planificador Intermodal" text="Articula Juliaca (vuelo) → Puno (lanzadera) → Puerto (muelle flotante) → Lago (circuitos). QR + PDF del pase único." accent="#0891b2"/>
              <Card icon="🏛️" title="Módulo 4 · Centro de Control Municipal" text="Dashboard en tiempo real: KPIs, bandeja de fiscalización, adherencia por empresa, alertas geocerca, emisión de actas." accent="#7c3aed"/>
            </Grid>
          </Section>

          {/* Architecture */}
          <Section title="⚙️ Arquitectura Técnica" color="#0891b2" bg="#ecfeff" border="#a5f3fc">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
              {[
                { layer:'Frontend', tech:'React 18 + Vite 8', detail:'Leaflet (mapa), Recharts (gráficas), QRCode.react (QR), jsPDF + html2canvas (PDF). CSS vanilla. Socket.io-client.' },
                { layer:'Backend', tech:'Node.js 24 + Express 4', detail:'REST API: /vehicles, /routes, /fares, /reports, /intermodal, /schedules, /dashboard. Socket.io GPS simulator cada 1.5s.' },
                { layer:'Base de Datos', tech:'SQLite 3 + Knex', detail:'6 tablas: routes, vehicles, fares, reports, schedules, geofence_alerts. Seed con datos reales de Puno. WAL mode.' },
              ].map(l => (
                <div key={l.layer} style={{ background:'#f8fafc', borderRadius:12, padding:16, border:'1px solid #e2e8f0' }}>
                  <p style={{ fontSize:10, color:'#0891b2', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>{l.layer}</p>
                  <p style={{ fontWeight:800, fontSize:14, color:'#0f172a', marginTop:4 }}>{l.tech}</p>
                  <p style={{ fontSize:11, color:'#64748b', marginTop:6, lineHeight:1.5 }}>{l.detail}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Legal basis */}
          <Section title="📜 Marco Legal & Normativo" color="#7c3aed" bg="#faf5ff" border="#e9d5ff">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[
                ['Ord. Municipal Nº 106-2026 (MPP)', 'Fija tarifa urbana S/ 1.00. Base legal del módulo de fiscalización.'],
                ['Indecopi — Art. 29 Ley Consumidor', 'Obliga el medio pasaje a universitarios y escolares. Sistema genera ticket de denuncia.'],
                ['DIRCETUR Puno', 'Regula tarifas turísticas lacustres. Integrado en planificador intermodal.'],
                ['MTC — Tarifa Interurbana', 'Lanzadera Juliaca–Puno: S/ 6.00 regulado. Integrado en Tramo 1 del itinerario.'],
              ].map(([title, text]) => (
                <div key={title} style={{ background:'#fff', borderRadius:10, padding:'12px 14px', border:'1px solid #e9d5ff' }}>
                  <p style={{ fontWeight:700, fontSize:12, color:'#7c3aed' }}>{title}</p>
                  <p style={{ fontSize:11, color:'#475569', marginTop:4, lineHeight:1.5 }}>{text}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Impact */}
          <Section title="📊 Impacto Esperado" color="#d97706" bg="#fffbeb" border="#fde68a">
            <Grid cols={4}>
              {[
                { metric:'-18%', label:'Tiempo de viaje', sub:'en eje principal' },
                { metric:'94%',  label:'Cobertura GPS',   sub:'flota activa' },
                { metric:'S/1',  label:'Tarifa protegida', sub:'Ord. 106-2026' },
                { metric:'200m', label:'Muelle flotante', sub:'nivel -0.42m' },
              ].map(m => (
                <div key={m.metric} style={{ textAlign:'center', background:'#fff', borderRadius:12, padding:'16px 12px', border:'1px solid #fde68a' }}>
                  <p style={{ fontSize:28, fontWeight:900, color:'#d97706', fontFamily:'JetBrains Mono, monospace' }}>{m.metric}</p>
                  <p style={{ fontWeight:700, fontSize:12, color:'#0f172a', marginTop:4 }}>{m.label}</p>
                  <p style={{ fontSize:10, color:'#94a3b8' }}>{m.sub}</p>
                </div>
              ))}
            </Grid>
          </Section>

        </div>
      </div>
    </div>
  )
}

function Section({ title, color, bg, border, children }) {
  return (
    <div style={{ border:`1px solid ${border}`, borderRadius:16, overflow:'hidden' }}>
      <div style={{ background:bg, padding:'12px 20px', borderBottom:`1px solid ${border}` }}>
        <h3 style={{ fontSize:14, fontWeight:800, color }}>{title}</h3>
      </div>
      <div style={{ padding:20 }}>{children}</div>
    </div>
  )
}

function Grid({ cols, children }) {
  return <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap:12 }}>{children}</div>
}

function Card({ icon, title, text, accent = '#64748b' }) {
  return (
    <div style={{ background:'#f8fafc', borderRadius:12, padding:'14px 16px', border:'1px solid #e2e8f0', borderLeft:`3px solid ${accent}` }}>
      <p style={{ fontSize:18, marginBottom:6 }}>{icon}</p>
      <p style={{ fontWeight:700, fontSize:13, color:'#0f172a', marginBottom:4 }}>{title}</p>
      <p style={{ fontSize:11, color:'#64748b', lineHeight:1.6 }}>{text}</p>
    </div>
  )
}
