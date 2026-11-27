import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { routesApi, vehiclesApi } from '../api/client'
import { useSocket } from '../hooks/useSocket'

// Fix default icon issue in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const VEHICLE_ICONS = {
  bus:     { emoji: '🚌', size: 28 },
  minibus: { emoji: '🚐', size: 26 },
  shuttle: { emoji: '🚐', size: 26 },
  boat:    { emoji: '⛵', size: 28 },
}

function makeVehicleIcon(type, routeCode) {
  const colors = { L18:'#2563eb', L22:'#16a34a', AERO:'#d97706', LAKE:'#0891b2' }
  const bg = colors[routeCode] || '#64748b'
  const icon = VEHICLE_ICONS[type] || VEHICLE_ICONS.bus
  return L.divIcon({
    className: '',
    html: `<div style="background:${bg};width:${icon.size}px;height:${icon.size}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer">${icon.emoji}</div>`,
    iconSize: [icon.size, icon.size],
    iconAnchor: [icon.size / 2, icon.size / 2],
  })
}

const LANDMARKS = [
  { name: 'Plaza de Armas Puno',       coords: [-15.8402,-70.0219], icon: '🏛️' },
  { name: 'Puerto Muelle Puno',        coords: [-15.8365,-70.0135], icon: '⚓' },
  { name: 'Terminal Terrestre',        coords: [-15.8475,-70.0165], icon: '🚉' },
  { name: 'Alto Puno',                 coords: [-15.8150,-70.0380], icon: '📍' },
  { name: 'Salcedo / UNA Puno',        coords: [-15.8750,-69.9980], icon: '🎓' },
  { name: 'Islas Flotantes de los Uros', coords: [-15.8200,-69.9720], icon: '🏝️' },
]

function FocusController({ focus }) {
  const map = useMap()
  useEffect(() => {
    if (focus === 'urban')    map.flyTo([-15.8402, -70.0219], 15, { duration: 1 })
    if (focus === 'lake')     map.flyTo([-15.8280, -69.9930], 14, { duration: 1 })
    if (focus === 'regional') map.flyTo([-15.70, -70.05], 11, { duration: 1 })
  }, [focus, map])
  return null
}

export default function MapView({ activeFilter, focus, onGeofenceAlert }) {
  const [routes, setRoutes]   = useState([])
  const [vehicles, setVehicles] = useState({})
  const markersRef = useRef({})
  const { on } = useSocket()

  useEffect(() => {
    routesApi.getAll().then(r => setRoutes(r.data.data)).catch(() => {})
    vehiclesApi.getAll().then(r => {
      const map = {}
      r.data.data.forEach(v => { map[v.id] = v })
      setVehicles(map)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const off = on('vehicle:update', (v) => {
      setVehicles(prev => ({ ...prev, [v.id]: { ...prev[v.id], ...v } }))
    })
    return off
  }, [on])

  const filteredRoutes = activeFilter === 'all'
    ? routes
    : routes.filter(r => r.code === activeFilter)

  const filteredVehicles = activeFilter === 'all'
    ? Object.values(vehicles)
    : Object.values(vehicles).filter(v => v.route_code === activeFilter)

  return (
    <MapContainer
      center={[-15.8402, -70.0219]}
      zoom={14}
      style={{ height: '520px', width: '100%', borderRadius: '0' }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FocusController focus={focus} />

      {/* Landmarks */}
      {LANDMARKS.map(lm => (
        <Marker key={lm.name} position={lm.coords} icon={L.divIcon({
          className: '',
          html: `<div style="font-size:18px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.5))">${lm.icon}</div>`,
          iconSize: [22, 22], iconAnchor: [11, 11]
        })}>
          <Popup><strong>{lm.name}</strong></Popup>
        </Marker>
      ))}

      {/* Route polylines */}
      {filteredRoutes.map(r => (
        <Polyline
          key={r.id}
          positions={r.path}
          color={r.color}
          weight={4}
          opacity={0.85}
          dashArray={r.dashed ? '10, 8' : undefined}
        />
      ))}

      {/* Live vehicles */}
      {filteredVehicles.map(v => (
        <Marker
          key={v.id}
          position={[v.lat, v.lng]}
          icon={makeVehicleIcon(v.type, v.route_code)}
        >
          <Popup>
            <div style={{ fontSize:12, minWidth:160, fontFamily:'Inter,sans-serif' }}>
              <p style={{ fontWeight:800, fontSize:14, color:'#0f172a', marginBottom:2 }}>{v.plate}</p>
              <p style={{ color:'#64748b', marginBottom:6 }}>{v.company}</p>
              <div style={{ display:'flex', justifyContent:'space-between', paddingTop:6, borderTop:'1px solid #f1f5f9', marginBottom:6 }}>
                <span>🚀 {v.speed} km/h</span>
                <span>👥 {v.occupancy}/{v.capacity}</span>
              </div>
              <div style={{ background:'#f1f5f9', borderRadius:20, height:6, overflow:'hidden' }}>
                <div style={{ width:`${(v.occupancy/v.capacity)*100}%`, height:'100%', background: v.occupancy/v.capacity > 0.8 ? '#ef4444' : '#16a34a', borderRadius:20 }} />
              </div>
              <p style={{ color:'#94a3b8', fontSize:10, marginTop:2 }}>Ocupación</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
