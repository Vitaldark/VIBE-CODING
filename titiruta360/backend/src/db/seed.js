const db = require('./database');
const { v4: uuidv4 } = require('uuid');

// ─────────────────────────────────────────────
// SEED DATA — Only if tables are empty
// ─────────────────────────────────────────────

function seedIfEmpty() {
  const routeCount = db.prepare('SELECT COUNT(*) as count FROM routes').get().count;
  if (routeCount > 0) {
    console.log('📦 Database already seeded. Skipping.');
    return;
  }

  console.log('🌱 Seeding database with Puno transport data...');

  // ── ROUTES ──────────────────────────────────
  const insertRoute = db.prepare(`
    INSERT INTO routes (id, code, name, company, color, dashed, path_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const routes = [
    {
      id: uuidv4(), code: 'L18',
      name: 'Línea 18 — Alto Puno · Centro · Salcedo',
      company: 'Empresa 18 de Febrero', color: '#2563eb', dashed: 0,
      path: [
        [-15.8150, -70.0380], [-15.8200, -70.0330], [-15.8260, -70.0290],
        [-15.8310, -70.0260], [-15.8360, -70.0240], [-15.8402, -70.0219],
        [-15.8440, -70.0180], [-15.8520, -70.0100], [-15.8600, -70.0020],
        [-15.8680, -69.9960], [-15.8750, -69.9980]
      ]
    },
    {
      id: uuidv4(), code: 'L22',
      name: 'Línea 22 — Terminal Terrestre · Puerto Muelle',
      company: 'Consorcio Línea 22', color: '#16a34a', dashed: 0,
      path: [
        [-15.8475, -70.0165], [-15.8450, -70.0155], [-15.8420, -70.0180],
        [-15.8402, -70.0219], [-15.8390, -70.0180], [-15.8370, -70.0155],
        [-15.8365, -70.0135]
      ]
    },
    {
      id: uuidv4(), code: 'AERO',
      name: 'Lanzadera Aeropuerto Juliaca → Puno',
      company: 'Turismo Titicaca Express', color: '#d97706', dashed: 0,
      path: [
        [-15.4671, -70.1583], [-15.5200, -70.1200], [-15.5900, -70.0900],
        [-15.6500, -70.0700], [-15.7200, -70.0500], [-15.7800, -70.0350],
        [-15.8402, -70.0219]
      ]
    },
    {
      id: uuidv4(), code: 'LAKE',
      name: 'Ruta Lacustre — Muelle Flotante · Islas Uros',
      company: 'Asociación Lacustre Uros-Taquile', color: '#0891b2', dashed: 1,
      path: [
        [-15.8365, -70.0135], [-15.8300, -70.0050], [-15.8250, -69.9950],
        [-15.8220, -69.9850], [-15.8200, -69.9720]
      ]
    }
  ];

  for (const r of routes) {
    insertRoute.run(r.id, r.code, r.name, r.company, r.color, r.dashed, JSON.stringify(r.path));
  }

  // ── VEHICLES ─────────────────────────────────
  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (id, plate, route_code, company, type, lat, lng, speed, occupancy, capacity, heading, path_index)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const vehicles = [
    { id: uuidv4(), plate: 'Z4B-782', route: 'L18', company: 'Emp. 18 de Febrero', type: 'bus',      lat: -15.8260, lng: -70.0290, speed: 28, occupancy: 15, capacity: 22, heading: 180, pathIdx: 2 },
    { id: uuidv4(), plate: 'X2M-419', route: 'L18', company: 'Emp. 18 de Febrero', type: 'bus',      lat: -15.8450, lng: -70.0180, speed: 22, occupancy: 18, capacity: 22, heading: 160, pathIdx: 5 },
    { id: uuidv4(), plate: 'A9K-105', route: 'L22', company: 'Consorcio Línea 22', type: 'minibus',  lat: -15.8440, lng: -70.0180, speed: 18, occupancy: 10, capacity: 15, heading: 90,  pathIdx: 2 },
    { id: uuidv4(), plate: 'V3T-890', route: 'L22', company: 'Consorcio Línea 22', type: 'minibus',  lat: -15.8402, lng: -70.0219, speed: 0,  occupancy: 14, capacity: 15, heading: 90,  pathIdx: 3 },
    { id: uuidv4(), plate: 'Z9P-312', route: 'AERO', company: 'Titicaca Express',  type: 'shuttle',  lat: -15.6500, lng: -70.0700, speed: 95, occupancy: 8,  capacity: 12, heading: 160, pathIdx: 3 },
    { id: uuidv4(), plate: 'LP-2048-M', route: 'LAKE', company: 'Asoc. Lacustre', type: 'boat',    lat: -15.8300, lng: -70.0050, speed: 12, occupancy: 20, capacity: 25, heading: 70,  pathIdx: 1 },
  ];

  for (const v of vehicles) {
    insertVehicle.run(v.id, v.plate, v.route, v.company, v.type, v.lat, v.lng, v.speed, v.occupancy, v.capacity, v.heading, v.pathIdx);
  }

  // ── FARES ────────────────────────────────────
  const insertFare = db.prepare(`
    INSERT INTO fares (id, route_id, route_name, passenger_type, passenger_label, amount, legal_basis)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const faresData = [
    { routeId: 'L18', routeName: 'Línea 18 (Alto Puno – Centro – Salcedo)', type: 'adult',      label: 'Adulto',           amount: 1.00, basis: 'Ordenanza Municipal N.º 106-2026 — Tarifa plana urbana MPP' },
    { routeId: 'L18', routeName: 'Línea 18 (Alto Puno – Centro – Salcedo)', type: 'university', label: 'Universitario',    amount: 0.50, basis: 'Ley de Medio Pasaje — Art. 29 (sancionado por Indecopi)' },
    { routeId: 'L18', routeName: 'Línea 18 (Alto Puno – Centro – Salcedo)', type: 'school',     label: 'Escolar',          amount: 0.50, basis: 'Ley de Medio Pasaje — Educación básica regular' },
    { routeId: 'L22', routeName: 'Línea 22 (Terminal – Puerto Muelle)',      type: 'adult',      label: 'Adulto',           amount: 1.00, basis: 'Ordenanza Municipal N.º 106-2026 — Tarifa plana urbana MPP' },
    { routeId: 'L22', routeName: 'Línea 22 (Terminal – Puerto Muelle)',      type: 'university', label: 'Universitario',    amount: 0.50, basis: 'Ley de Medio Pasaje — Art. 29' },
    { routeId: 'L22', routeName: 'Línea 22 (Terminal – Puerto Muelle)',      type: 'school',     label: 'Escolar',          amount: 0.50, basis: 'Ley de Medio Pasaje — Educación básica regular' },
    { routeId: 'AERO', routeName: 'Lanzadera Aeropuerto Juliaca → Puno',    type: 'adult',      label: 'Adulto',           amount: 6.00, basis: 'Tarifa interurbana regulada MTC — Tramo Juliaca-Puno (115 km)' },
    { routeId: 'LAKE', routeName: 'Lancha Turística (Muelle → Islas Uros)', type: 'adult',      label: 'Adulto',           amount: 15.00, basis: 'DIRCETUR Puno — Tarifa turística lacustre ida y vuelta' },
    { routeId: 'LAKE', routeName: 'Lancha Turística (Muelle → Islas Uros)', type: 'university', label: 'Universitario',    amount: 10.00, basis: 'DIRCETUR Puno — Descuento con carnet universitario vigente' },
  ];

  for (const f of faresData) {
    insertFare.run(uuidv4(), f.routeId, f.routeName, f.type, f.label, f.amount, f.basis);
  }

  // ── SCHEDULES ────────────────────────────────
  const insertSchedule = db.prepare(`
    INSERT INTO schedules (id, unit, corridor, departure_time, sync_info, fare_amount, fare_label, available_seats, total_seats)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const schedulesData = [
    { unit: 'Sprinter Z9P-312', corridor: 'Aeropuerto Juliaca → Plaza Puno → Muelle', time: '14:45', sync: 'Vuelo LA2091 aterrizaje 14:20', fare: 6.00, label: 'S/ 6.00', seats: 7, total: 12 },
    { unit: 'Lancha Solar "Inti Titicaca"', corridor: 'Muelle Flotante Puno → Islas Flotantes de los Uros', time: '15:15', sync: 'Conexión Lanzadera 14:45', fare: 15.00, label: 'S/ 15.00', seats: 12, total: 20 },
    { unit: 'Bus "Chullpa Express"', corridor: 'Plaza de Armas Puno → Complejo Sillustani', time: '15:30', sync: 'Circuito Quechua Tarde', fare: 12.00, label: 'S/ 12.00', seats: 9, total: 18 },
    { unit: 'Van "Aymara Sur"', corridor: 'Terminal Terrestre → Chucuito / Aramu Muru', time: '16:00', sync: 'Frecuencia Regular', fare: 8.00, label: 'S/ 8.00', seats: 5, total: 10 },
    { unit: 'Lancha "Titicaca Star"', corridor: 'Muelle Flotante Puno → Isla Taquile', time: '08:00', sync: 'Circuito Día Completo', fare: 25.00, label: 'S/ 25.00', seats: 15, total: 20 },
    { unit: 'Van "Capachica Express"', corridor: 'Plaza de Armas Puno → Llachón / Capachica', time: '07:30', sync: 'Frecuencia Mañana', fare: 10.00, label: 'S/ 10.00', seats: 3, total: 8 },
  ];

  for (const s of schedulesData) {
    insertSchedule.run(uuidv4(), s.unit, s.corridor, s.time, s.sync, s.fare, s.label, s.seats, s.total);
  }

  // ── SAMPLE REPORTS (pre-loaded) ──────────────
  const insertReport = db.prepare(`
    INSERT INTO reports (id, ticket_id, timestamp, plate, route, company, infraction_type, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const reportsData = [
    { ticket: 'DEN-2026-412', ts: '2026-11-27 13:18:00', plate: 'Z4B-782', route: 'Línea 18', company: 'Emp. 18 de Febrero', type: 'Recorte de ruta (no sube a Alto Puno/Salcedo)', status: 'Pendiente' },
    { ticket: 'DEN-2026-411', ts: '2026-11-27 12:45:00', plate: 'A9K-105', route: 'Línea 22', company: 'Consorcio Línea 22',  type: 'Cobro excesivo > S/ 1.00', status: 'Pendiente' },
    { ticket: 'DEN-2026-409', ts: '2026-11-27 11:30:00', plate: 'X2M-419', route: 'Línea 18', company: 'Emp. 18 de Febrero', type: 'Negativa de medio pasaje', status: 'Acta Emitida' },
    { ticket: 'DEN-2026-405', ts: '2026-11-27 10:12:00', plate: 'V3T-890', route: 'Línea 22', company: 'Consorcio Línea 22',  type: 'Exceso de velocidad / Temeridad', status: 'Pendiente' },
  ];

  for (const r of reportsData) {
    insertReport.run(uuidv4(), r.ticket, r.ts, r.plate, r.route, r.company, r.type, r.status);
  }

  console.log('✅ Database seeded successfully!');
  console.log(`   → ${routes.length} routes`);
  console.log(`   → ${vehicles.length} vehicles`);
  console.log(`   → ${faresData.length} fare entries`);
  console.log(`   → ${schedulesData.length} schedule entries`);
  console.log(`   → ${reportsData.length} sample reports`);
}

module.exports = { seedIfEmpty };
