const { db } = require('../db/database');
const { v4: uuidv4 } = require('uuid');

const ROUTE_PATHS = {
  L18:  [[-15.8150,-70.0380],[-15.8200,-70.0330],[-15.8260,-70.0290],[-15.8310,-70.0260],[-15.8360,-70.0240],[-15.8402,-70.0219],[-15.8440,-70.0180],[-15.8520,-70.0100],[-15.8600,-70.0020],[-15.8680,-69.9960],[-15.8750,-69.9980]],
  L22:  [[-15.8475,-70.0165],[-15.8450,-70.0155],[-15.8420,-70.0180],[-15.8402,-70.0219],[-15.8390,-70.0180],[-15.8370,-70.0155],[-15.8365,-70.0135]],
  AERO: [[-15.4671,-70.1583],[-15.5200,-70.1200],[-15.5900,-70.0900],[-15.6500,-70.0700],[-15.7200,-70.0500],[-15.7800,-70.0350],[-15.8402,-70.0219]],
  LAKE: [[-15.8365,-70.0135],[-15.8300,-70.0050],[-15.8250,-69.9950],[-15.8220,-69.9850],[-15.8200,-69.9720]],
};

let simulationInterval = null;
const directionState = {};

function computeHeading(from, to) {
  return (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
}

function startGPSSimulation(io) {
  if (simulationInterval) return;
  console.log('🛰️  GPS Simulator started');

  simulationInterval = setInterval(async () => {
    try {
      const vehicles = await db('vehicles').where('status', 'active');

      for (const v of vehicles) {
        const path = ROUTE_PATHS[v.route_code];
        if (!path || path.length < 2) continue;

        if (!directionState[v.id]) directionState[v.id] = 1;
        const direction = directionState[v.id];
        let pathIndex = v.path_index;
        const nextIndex = pathIndex + direction;

        if (nextIndex >= path.length) {
          directionState[v.id] = -1;
          pathIndex = path.length - 2;
        } else if (nextIndex < 0) {
          directionState[v.id] = 1;
          pathIndex = 1;
        } else {
          pathIndex = nextIndex;
        }

        const to   = path[Math.min(path.length - 1, pathIndex)];
        const from = path[Math.max(0, pathIndex - 1)];
        const jitter = 0.0003;
        const lat = to[0] + (Math.random() - 0.5) * jitter;
        const lng = to[1] + (Math.random() - 0.5) * jitter;

        const baseSpeed = v.route_code === 'AERO' ? 90 : v.route_code === 'LAKE' ? 12 : 25;
        const speed = Math.round(Math.max(0, baseSpeed + (Math.random() - 0.5) * 10));
        const occupancy = Math.min(v.capacity, Math.max(0, v.occupancy + Math.floor((Math.random() - 0.5) * 3)));
        const heading = computeHeading(from, to);

        await db('vehicles').where('id', v.id).update({ lat, lng, speed, heading, occupancy, path_index: pathIndex });

        io.emit('vehicle:update', {
          id: v.id, plate: v.plate, route_code: v.route_code,
          company: v.company, type: v.type,
          lat, lng, speed, heading, occupancy, capacity: v.capacity, status: v.status,
        });

        // Occasional geofence violation for demo
        if (v.route_code === 'L18' && Math.random() < 0.003 && pathIndex > 2) {
          const alertId = uuidv4();
          const description = `Unidad ${v.plate} (Línea 18) abandonó geocerca antes de llegar a Alto Puno.`;
          try {
            await db('geofence_alerts').insert({ id: alertId, vehicle_id: v.id, plate: v.plate, alert_type: 'ROUTE_DEVIATION', description, lat, lng });
          } catch (_) { /* ignore */ }
          io.emit('geofence:alert', { id: alertId, plate: v.plate, route: v.route_code, zone: 'Alto Puno', description, lat, lng, timestamp: new Date().toISOString() });
        }
      }
    } catch (err) {
      console.error('GPS sim error:', err.message);
    }
  }, 1500);
}

function stopGPSSimulation() {
  if (simulationInterval) { clearInterval(simulationInterval); simulationInterval = null; }
}

module.exports = { startGPSSimulation, stopGPSSimulation };
