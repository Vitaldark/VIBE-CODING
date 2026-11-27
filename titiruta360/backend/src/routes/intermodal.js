const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

const ROUTES_DATA = {
  airport_uros: {
    steps: [
      { mode:'shuttle', label:'Tramo 1 • Bus Lanzadera Sincronizado', departure:'14:45', detail:'Aeropuerto Juliaca (Puerta 2) → Puerto Muelle Puno · Salida 25 min post-vuelo LA2091', time:'55 min', fare:6.00, note:'Vuelo LA2091 aterrizaje 14:20' },
      { mode:'foot',    label:'Tramo 2 • Embarque Muelle Flotante Modular', departure:'15:40', detail:'Pasarela flotante de 200m adaptada a nivel actual (-0.42m) · Control Capitanía', time:'8 min', fare:0 },
      { mode:'boat',    label:'Tramo 3 • Lancha Ecológica Bahía Interior',  departure:'15:50', detail:'Canal navegable señalado → Islas Flotantes de los Uros (Ida y Vuelta)', time:'25 min', fare:15.00 },
    ],
    totalTime: '1h 20 min',
  },
  airport_sillustani: {
    steps: [
      { mode:'shuttle', label:'Lanzadera Aeropuerto → Plaza de Armas Puno', departure:'14:45', detail:'Sprinter Z9P-312 · Juliaca → Puno', time:'45 min', fare:6.00 },
      { mode:'van',     label:'Bus Circuito Quechua → Sillustani',          departure:'15:30', detail:'Van "Chullpa Express" · Puno → Sillustani', time:'35 min', fare:12.00 },
    ],
    totalTime: '1h 25 min',
  },
  airport_chucuito: {
    steps: [
      { mode:'shuttle', label:'Lanzadera Aeropuerto → Plaza de Armas Puno', departure:'14:45', detail:'Sprinter Z9P-312 · Juliaca → Puno', time:'45 min', fare:6.00 },
      { mode:'van',     label:'Van Circuito Aymara → Chucuito',             departure:'15:30', detail:'Van "Aymara Sur" · Puno → Chucuito', time:'30 min', fare:8.00 },
    ],
    totalTime: '1h 20 min',
  },
  airport_capachica: {
    steps: [
      { mode:'shuttle', label:'Lanzadera Aeropuerto → Plaza de Armas Puno', departure:'07:30', detail:'Sprinter Z9P-312 · Juliaca → Puno', time:'45 min', fare:6.00 },
      { mode:'van',     label:'Van → Capachica / Llachón',                   departure:'08:30', detail:'Van "Capachica Express" · Puno → Capachica', time:'2h', fare:10.00 },
    ],
    totalTime: '2h 55 min',
  },
  terminal_uros: {
    steps: [
      { mode:'bus',  label:'Línea 22 → Puerto Muelle',                    departure:'15:00', detail:'Bus Z4B-782 · Terminal → Puerto Muelle', time:'12 min', fare:1.00 },
      { mode:'boat', label:'Lancha Solar → Islas Flotantes de los Uros',  departure:'15:15', detail:'Lancha eléctrica con guía oficial',       time:'25 min', fare:15.00 },
    ],
    totalTime: '37 min',
  },
  terminal_sillustani: {
    steps: [
      { mode:'bus', label:'Línea 18 → Plaza de Armas',   departure:'15:00', detail:'Bus X2M-419 · Terminal → Plaza', time:'10 min', fare:1.00 },
      { mode:'van', label:'Van Circuito → Sillustani',   departure:'15:15', detail:'Van "Chullpa Express"',          time:'35 min', fare:12.00 },
    ],
    totalTime: '50 min',
  },
  terminal_chucuito: {
    steps: [
      { mode:'van', label:'Van Circuito Aymara → Chucuito', departure:'15:00', detail:'Van "Aymara Sur" · Terminal → Chucuito', time:'30 min', fare:8.00 },
    ],
    totalTime: '30 min',
  },
  terminal_capachica: {
    steps: [
      { mode:'van', label:'Van → Capachica / Llachón', departure:'07:30', detail:'Van "Capachica Express"', time:'2h', fare:10.00 },
    ],
    totalTime: '2h',
  },
  plaza_uros: {
    steps: [
      { mode:'walk', label:'Traslado a pie — Plaza → Puerto Muelle',    departure:'15:00', detail:'700 m · 8 minutos',  time:'8 min',  fare:0 },
      { mode:'boat', label:'Lancha Solar → Islas Flotantes de los Uros',departure:'15:15', detail:'Lancha eléctrica', time:'25 min', fare:15.00 },
    ],
    totalTime: '33 min',
  },
  plaza_sillustani: {
    steps: [
      { mode:'van', label:'Van Circuito Quechua → Sillustani', departure:'15:30', detail:'Van "Chullpa Express" · Plaza → Sillustani', time:'35 min', fare:12.00 },
    ],
    totalTime: '35 min',
  },
  plaza_chucuito: {
    steps: [
      { mode:'van', label:'Van Circuito Aymara → Chucuito', departure:'16:00', detail:'Van "Aymara Sur" · Plaza → Chucuito', time:'30 min', fare:8.00 },
    ],
    totalTime: '30 min',
  },
  plaza_capachica: {
    steps: [
      { mode:'van', label:'Van → Capachica / Llachón', departure:'07:30', detail:'Van "Capachica Express" · Plaza → Capachica', time:'2h', fare:10.00 },
    ],
    totalTime: '2h',
  },
};

router.post('/plan', (req, res) => {
  try {
    const { origin, destination, passengers = 1 } = req.body;
    if (!origin || !destination)
      return res.status(400).json({ success: false, error: 'origin and destination are required' });

    const key = `${origin}_${destination}`;
    const template = ROUTES_DATA[key];

    if (!template) {
      return res.status(404).json({ success: false, error: `No route available for ${origin} → ${destination}` });
    }

    const pax = Math.max(1, Math.min(10, parseInt(passengers)));
    const totalFarePerPerson = template.steps.reduce((s, step) => s + (step.fare || 0), 0);
    const totalFare = (totalFarePerPerson * pax).toFixed(2);

    const reservationCode = `TR-${Date.now().toString(36).toUpperCase().slice(-6)}`;

    res.json({
      success: true,
      data: {
        origin, destination,
        passengers: pax,
        totalTime: template.totalTime,
        totalFare,
        farePerPerson: totalFarePerPerson.toFixed(2),
        steps: template.steps,
        reservationCode,
        generatedAt: new Date().toISOString(),
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/origins', (_req, res) => {
  res.json({ success: true, data: [
    { id: 'airport',  label: 'Aeropuerto Inca Manco Cápac (Juliaca)' },
    { id: 'terminal', label: 'Terminal Terrestre Puno' },
    { id: 'plaza',    label: 'Plaza de Armas Puno' },
  ]});
});

router.get('/destinations', (_req, res) => {
  res.json({ success: true, data: [
    { id: 'uros',       label: 'Islas Flotantes de los Uros' },
    { id: 'sillustani', label: 'Complejo Arqueológico Sillustani' },
    { id: 'chucuito',   label: 'Chucuito — Templo de la Fertilidad' },
    { id: 'capachica',  label: 'Península de Capachica / Llachón' },
  ]});
});

module.exports = router;
