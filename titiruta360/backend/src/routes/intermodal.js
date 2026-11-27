const express = require('express');
const router = express.Router();

// Intermodal route data matrix
const INTERMODAL_DATA = {
  origins: {
    airport:  { label: 'Aeropuerto Inca Manco Cápac (Juliaca)', coords: [-15.4671, -70.1583] },
    terminal: { label: 'Terminal Terrestre Puno',                coords: [-15.8475, -70.0165] },
    plaza:    { label: 'Plaza de Armas Puno',                    coords: [-15.8402, -70.0219] },
  },
  destinations: {
    uros:      { label: 'Islas Flotantes de los Uros',         coords: [-15.8200, -69.9720] },
    sillustani:{ label: 'Complejo Arqueológico Sillustani',    coords: [-15.7215, -70.1580] },
    chucuito:  { label: 'Chucuito — Templo de la Fertilidad', coords: [-15.8930, -69.8890] },
    capachica: { label: 'Península de Capachica / Llachón',   coords: [-15.6800, -69.8200] },
  }
};

// Route plans matrix: origin -> destination -> steps
function buildPlan(origin, destination, pax) {
  const plans = {
    airport_uros: {
      totalTime: '1h 45m',
      totalFare: 21.00,
      steps: [
        { mode: 'shuttle', icon: 'car', label: 'Lanzadera Turismo Titicaca Express', detail: 'Aeropuerto Juliaca → Plaza de Armas Puno', time: '45 min', fare: 6.00, departure: '14:45', note: 'Sincronizada con vuelos entrantes' },
        { mode: 'walk',    icon: 'footprints', label: 'Caminata al Puerto Muelle', detail: 'Plaza de Armas → Muelle Flotante Puno', time: '8 min',  fare: 0, departure: '15:33' },
        { mode: 'boat',    icon: 'anchor', label: 'Lancha Solar "Inti Titicaca"', detail: 'Muelle Flotante → Islas Flotantes de los Uros', time: '25 min', fare: 15.00, departure: '15:15', note: 'Muelle flotante operativo — nivel lago -0.42m' },
      ]
    },
    airport_sillustani: {
      totalTime: '1h 20m',
      totalFare: 18.00,
      steps: [
        { mode: 'shuttle', icon: 'car',   label: 'Lanzadera Turismo Titicaca Express', detail: 'Aeropuerto Juliaca → Plaza de Armas Puno', time: '45 min', fare: 6.00, departure: '14:45' },
        { mode: 'bus',     icon: 'bus',   label: 'Bus Turístico "Chullpa Express"', detail: 'Plaza de Armas → Complejo Sillustani', time: '35 min', fare: 12.00, departure: '15:30', note: 'Circuito Quechua Tarde' },
      ]
    },
    airport_chucuito: {
      totalTime: '1h 55m',
      totalFare: 14.00,
      steps: [
        { mode: 'shuttle', icon: 'car', label: 'Lanzadera Turismo Titicaca Express', detail: 'Aeropuerto Juliaca → Terminal Terrestre Puno', time: '45 min', fare: 6.00, departure: '14:45' },
        { mode: 'van',     icon: 'truck', label: 'Van Alimentadora "Aymara Sur"', detail: 'Terminal Terrestre → Chucuito / Aramu Muru', time: '30 min', fare: 8.00, departure: '16:00', note: 'Circuito Aymara Sur' },
      ]
    },
    airport_capachica: {
      totalTime: '2h 30m',
      totalFare: 16.00,
      steps: [
        { mode: 'shuttle', icon: 'car',   label: 'Lanzadera Turismo Titicaca Express', detail: 'Aeropuerto Juliaca → Plaza de Armas Puno', time: '45 min', fare: 6.00, departure: '14:45' },
        { mode: 'van',     icon: 'truck', label: 'Van Alimentadora "Capachica Express"', detail: 'Plaza de Armas → Llachón / Capachica', time: '1h 15 min', fare: 10.00, departure: '07:30', note: 'Frecuencia mañana — reservar con anticipación' },
      ]
    },
    terminal_uros: {
      totalTime: '55 min',
      totalFare: 16.00,
      steps: [
        { mode: 'bus',  icon: 'bus',    label: 'Línea 22 — Consorcio Línea 22', detail: 'Terminal Terrestre → Puerto Muelle Puno', time: '20 min', fare: 1.00, departure: '15:00' },
        { mode: 'walk', icon: 'footprints', label: 'Acceso al Muelle Flotante', detail: 'Paradero → Muelle Flotante Puno', time: '5 min', fare: 0, departure: '15:20' },
        { mode: 'boat', icon: 'anchor', label: 'Lancha Solar "Inti Titicaca"', detail: 'Muelle Flotante → Islas Flotantes de los Uros', time: '25 min', fare: 15.00, departure: '15:15', note: 'Muelle flotante operativo' },
      ]
    },
    terminal_sillustani: {
      totalTime: '1h 05m',
      totalFare: 13.00,
      steps: [
        { mode: 'bus', icon: 'bus',   label: 'Línea 22 → Línea 18 (Transbordo Plaza)', detail: 'Terminal Terrestre → Plaza de Armas', time: '20 min', fare: 1.00, departure: '15:00' },
        { mode: 'bus', icon: 'bus',   label: 'Bus Turístico "Chullpa Express"', detail: 'Plaza de Armas → Complejo Sillustani', time: '35 min', fare: 12.00, departure: '15:30' },
      ]
    },
    terminal_chucuito: {
      totalTime: '30 min',
      totalFare: 8.00,
      steps: [
        { mode: 'van', icon: 'truck', label: 'Van Alimentadora "Aymara Sur"', detail: 'Terminal Terrestre → Chucuito / Aramu Muru', time: '30 min', fare: 8.00, departure: '16:00' },
      ]
    },
    terminal_capachica: {
      totalTime: '1h 30m',
      totalFare: 11.00,
      steps: [
        { mode: 'bus', icon: 'bus',   label: 'Línea 22 → Transbordo Plaza', detail: 'Terminal Terrestre → Plaza de Armas', time: '20 min', fare: 1.00, departure: '15:00' },
        { mode: 'van', icon: 'truck', label: 'Van Alimentadora "Capachica Express"', detail: 'Plaza de Armas → Llachón / Capachica', time: '1h 15 min', fare: 10.00, departure: '07:30' },
      ]
    },
    plaza_uros: {
      totalTime: '33 min',
      totalFare: 15.00,
      steps: [
        { mode: 'walk', icon: 'footprints', label: 'Caminata al Puerto Muelle', detail: 'Plaza de Armas → Muelle Flotante Puno', time: '8 min', fare: 0, departure: '15:07' },
        { mode: 'boat', icon: 'anchor', label: 'Lancha Solar "Inti Titicaca"', detail: 'Muelle Flotante → Islas Flotantes de los Uros', time: '25 min', fare: 15.00, departure: '15:15', note: 'Muelle flotante operativo — nivel lago -0.42m' },
      ]
    },
    plaza_sillustani: {
      totalTime: '35 min',
      totalFare: 12.00,
      steps: [
        { mode: 'bus', icon: 'bus', label: 'Bus Turístico "Chullpa Express"', detail: 'Plaza de Armas → Complejo Sillustani', time: '35 min', fare: 12.00, departure: '15:30' },
      ]
    },
    plaza_chucuito: {
      totalTime: '45 min',
      totalFare: 9.00,
      steps: [
        { mode: 'bus', icon: 'bus',   label: 'Línea 22 (hacia Terminal)', detail: 'Plaza de Armas → Terminal Terrestre', time: '15 min', fare: 1.00, departure: '15:45' },
        { mode: 'van', icon: 'truck', label: 'Van Alimentadora "Aymara Sur"', detail: 'Terminal Terrestre → Chucuito / Aramu Muru', time: '30 min', fare: 8.00, departure: '16:00' },
      ]
    },
    plaza_capachica: {
      totalTime: '1h 20m',
      totalFare: 10.00,
      steps: [
        { mode: 'van', icon: 'truck', label: 'Van Alimentadora "Capachica Express"', detail: 'Plaza de Armas → Llachón / Capachica', time: '1h 15 min', fare: 10.00, departure: '07:30' },
      ]
    },
  };

  const key = `${origin}_${destination}`;
  const plan = plans[key];
  if (!plan) return null;

  // Calculate total fare for N passengers
  const totalForPax = plan.steps.reduce((sum, s) => sum + s.fare, 0) * pax;

  return {
    origin: INTERMODAL_DATA.origins[origin],
    destination: INTERMODAL_DATA.destinations[destination],
    passengers: pax,
    totalTime: plan.totalTime,
    totalFare: totalForPax.toFixed(2),
    farePerPerson: plan.steps.reduce((sum, s) => sum + s.fare, 0).toFixed(2),
    steps: plan.steps,
    reservationCode: `TR360-${Math.floor(1000 + Math.random() * 9000)}`,
  };
}

// POST /api/intermodal/plan
router.post('/plan', (req, res) => {
  try {
    const { origin, destination, passengers } = req.body;
    if (!origin || !destination) {
      return res.status(400).json({ success: false, error: 'origin and destination are required' });
    }

    const pax = parseInt(passengers) || 1;
    const plan = buildPlan(origin, destination, pax);

    if (!plan) {
      return res.status(404).json({ success: false, error: 'No intermodal route found for this combination' });
    }

    res.json({ success: true, data: plan });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/intermodal/origins — Available origins
router.get('/origins', (req, res) => {
  res.json({ success: true, data: Object.entries(INTERMODAL_DATA.origins).map(([k, v]) => ({ id: k, ...v })) });
});

// GET /api/intermodal/destinations — Available destinations
router.get('/destinations', (req, res) => {
  res.json({ success: true, data: Object.entries(INTERMODAL_DATA.destinations).map(([k, v]) => ({ id: k, ...v })) });
});

module.exports = router;
