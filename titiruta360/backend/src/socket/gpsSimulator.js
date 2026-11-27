const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

// Route paths from seed data (must match seed.js coordinates)
const ROUTE_PATHS = {
  L18: [
    [-15.8150, -70.0380], [-15.8200, -70.0330], [-15.8260, -70.0290],
    [-15.8310, -70.0260], [-15.8360, -70.0240], [-15.8402, -70.0219],
    [-15.8440, -70.0180], [-15.8520, -70.0100], [-15.8600, -70.0020],
    [-15.8680, -69.9960], [-15.8750, -69.9980]
  ],
  L22: [
    [-15.8475, -70.0165], [-15.8450, -70.0155], [-15.8420, -70.0180],
    [-15.8402, -70.0219], [-15.8390, -70.0180], [-15.8370, -70.0155],
    [-15.8365, -70.0135]
  ],
  AERO: [
    [-15.4671, -70.1583], [-15.5200, -70.1200], [-15.5900, -70.0900],
    [-15.6500, -70.0700], [-15.7200, -70.0500], [-15.7800, -70.0350],
    [-15.8402, -70.0219]
  ],
  LAKE: [
    [-15.8365, -70.0135], [-15.8300, -70.0050], [-15.8250, -69.9950],
    [-15.8220, -69.9850], [-15.8200, -69.9720]
  ]
};

// Geofence zones (peripheral zones that must be served)
const GEOFENCE_ZONES = {
  'Alto Puno': { center: [-15.8150, -70.0380], radius: 0.005, routes: ['L18'] },
  'Salcedo':   { center: [-15.8750, -69.9980], radius: 0.005, routes: ['L18'] },
};

let simulationInterval = null;
let directionState = {}; // per vehicle: 1 = forward, -1 = backward

function interpolate(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function computeHeading(from, to) {
  const dLat = to[0] - from[0];
  const dLng = to[1] - from[1];
  return (Math.atan2(dLng, dLat) * 180) / Math.PI;
}

function checkGeofenceViolation(vehicle, path) {
  if (!['L18'].includes(vehicle.route_code)) return null;

  // If vehicle is near the start of its route and hasn't reached Alto Puno (index 0 or 1)
  // simulate occasional violations for demo
  const shouldViolate = Math.random() < 0.003; // 0.3% chance per tick
  if (shouldViolate && vehicle.path_index > 2) {
    return {
      zone: 'Alto Puno',
      description: `Unidad ${vehicle.plate} (${vehicle.route_code}) abandonó geocerca antes de llegar a Alto Puno.`
    };
  }
  return null;
}

function startGPSSimulation(io) {
  if (simulationInterval) return;
  console.log('🛰️  GPS Simulator started');

  simulationInterval = setInterval(() => {
    const vehicles = db.prepare("SELECT * FROM vehicles WHERE status = 'active'").all();

    vehicles.forEach(v => {
      const path = ROUTE_PATHS[v.route_code];
      if (!path || path.length < 2) return;

      // Initialize direction state
      if (!directionState[v.id]) directionState[v.id] = 1;

      let pathIndex = v.path_index;
      const direction = directionState[v.id];
      const nextIndex = pathIndex + direction;

      // Reverse direction at endpoints
      if (nextIndex >= path.length) {
        directionState[v.id] = -1;
        pathIndex = path.length - 2;
      } else if (nextIndex < 0) {
        directionState[v.id] = 1;
        pathIndex = 1;
      } else {
        pathIndex = nextIndex;
      }

      const from = path[Math.max(0, pathIndex - 1)];
      const to = path[Math.min(path.length - 1, pathIndex)];

      // Add slight jitter for realism
      const jitter = 0.0003;
      const lat = to[0] + (Math.random() - 0.5) * jitter;
      const lng = to[1] + (Math.random() - 0.5) * jitter;

      // Vary speed realistically
      const baseSpeed = v.route_code === 'AERO' ? 90 : v.route_code === 'LAKE' ? 12 : 25;
      const speed = Math.max(0, baseSpeed + (Math.random() - 0.5) * 10);

      // Vary occupancy
      const occupancyChange = Math.floor((Math.random() - 0.5) * 3);
      const occupancy = Math.min(v.capacity, Math.max(0, v.occupancy + occupancyChange));

      const heading = computeHeading(from, to);

      // Update DB
      db.prepare(`
        UPDATE vehicles SET lat=?, lng=?, speed=?, heading=?, occupancy=?, path_index=?
        WHERE id=?
      `).run(lat, lng, Math.round(speed), heading, occupancy, pathIndex, v.id);

      // Emit GPS update via Socket.io
      io.emit('vehicle:update', {
        id: v.id,
        plate: v.plate,
        route_code: v.route_code,
        company: v.company,
        type: v.type,
        lat,
        lng,
        speed: Math.round(speed),
        heading,
        occupancy,
        capacity: v.capacity,
        status: v.status,
      });

      // Check for geofence violation
      const violation = checkGeofenceViolation(v, path);
      if (violation) {
        const alertId = uuidv4();
        try {
          db.prepare(`
            INSERT INTO geofence_alerts (id, vehicle_id, plate, alert_type, description, lat, lng)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `).run(alertId, v.id, v.plate, 'ROUTE_DEVIATION', violation.description, lat, lng);
        } catch (e) { /* ignore duplicate */ }

        io.emit('geofence:alert', {
          id: alertId,
          plate: v.plate,
          route: v.route_code,
          zone: violation.zone,
          description: violation.description,
          lat, lng,
          timestamp: new Date().toISOString(),
        });
      }
    });
  }, 1500); // Update every 1.5 seconds
}

function stopGPSSimulation() {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
    console.log('🛰️  GPS Simulator stopped');
  }
}

module.exports = { startGPSSimulation, stopGPSSimulation };
