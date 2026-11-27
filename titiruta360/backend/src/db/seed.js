const { db } = require('./database');
const { v4: uuidv4 } = require('uuid');

async function seedIfEmpty() {
  const count = await db('routes').count('id as c').first();
  if (count.c > 0) {
    console.log('📦 Database already seeded. Skipping.');
    return;
  }
  console.log('🌱 Seeding database...');

  // ── ROUTES ──────────────────────────────────
  const routes = [
    {
      id: uuidv4(), code: 'L18',
      name: 'Línea 18 — Alto Puno · Centro · Salcedo',
      company: 'Empresa 18 de Febrero', color: '#2563eb', dashed: 0,
      path_json: JSON.stringify([
        [-15.8150,-70.0380],[-15.8200,-70.0330],[-15.8260,-70.0290],
        [-15.8310,-70.0260],[-15.8360,-70.0240],[-15.8402,-70.0219],
        [-15.8440,-70.0180],[-15.8520,-70.0100],[-15.8600,-70.0020],
        [-15.8680,-69.9960],[-15.8750,-69.9980]
      ])
    },
    {
      id: uuidv4(), code: 'L22',
      name: 'Línea 22 — Terminal Terrestre · Puerto Muelle',
      company: 'Consorcio Línea 22', color: '#16a34a', dashed: 0,
      path_json: JSON.stringify([
        [-15.8475,-70.0165],[-15.8450,-70.0155],[-15.8420,-70.0180],
        [-15.8402,-70.0219],[-15.8390,-70.0180],[-15.8370,-70.0155],
        [-15.8365,-70.0135]
      ])
    },
    {
      id: uuidv4(), code: 'AERO',
      name: 'Lanzadera Aeropuerto Juliaca → Puno',
      company: 'Turismo Titicaca Express', color: '#d97706', dashed: 0,
      path_json: JSON.stringify([
        [-15.4671,-70.1583],[-15.5200,-70.1200],[-15.5900,-70.0900],
        [-15.6500,-70.0700],[-15.7200,-70.0500],[-15.7800,-70.0350],
        [-15.8402,-70.0219]
      ])
    },
    {
      id: uuidv4(), code: 'LAKE',
      name: 'Ruta Lacustre — Muelle Flotante · Islas Uros',
      company: 'Asociación Lacustre Uros-Taquile', color: '#0891b2', dashed: 1,
      path_json: JSON.stringify([
        [-15.8365,-70.0135],[-15.8300,-70.0050],[-15.8250,-69.9950],
        [-15.8220,-69.9850],[-15.8200,-69.9720]
      ])
    }
  ];
  await db('routes').insert(routes);

  // ── VEHICLES ─────────────────────────────────
  const vehicles = [
    { id:uuidv4(), plate:'Z4B-782',   route_code:'L18',  company:'Emp. 18 de Febrero', type:'bus',     lat:-15.8260, lng:-70.0290, speed:28, occupancy:15, capacity:22, heading:180, path_index:2 },
    { id:uuidv4(), plate:'X2M-419',   route_code:'L18',  company:'Emp. 18 de Febrero', type:'bus',     lat:-15.8450, lng:-70.0180, speed:22, occupancy:18, capacity:22, heading:160, path_index:5 },
    { id:uuidv4(), plate:'A9K-105',   route_code:'L22',  company:'Consorcio Línea 22', type:'minibus', lat:-15.8440, lng:-70.0180, speed:18, occupancy:10, capacity:15, heading:90,  path_index:2 },
    { id:uuidv4(), plate:'V3T-890',   route_code:'L22',  company:'Consorcio Línea 22', type:'minibus', lat:-15.8402, lng:-70.0219, speed:0,  occupancy:14, capacity:15, heading:90,  path_index:3 },
    { id:uuidv4(), plate:'Z9P-312',   route_code:'AERO', company:'Titicaca Express',   type:'shuttle', lat:-15.6500, lng:-70.0700, speed:95, occupancy:8,  capacity:12, heading:160, path_index:3 },
    { id:uuidv4(), plate:'LP-2048-M', route_code:'LAKE', company:'Asoc. Lacustre',     type:'boat',    lat:-15.8300, lng:-70.0050, speed:12, occupancy:20, capacity:25, heading:70,  path_index:1 },
  ];
  await db('vehicles').insert(vehicles);

  // ── FARES ────────────────────────────────────
  const fares = [
    { id:uuidv4(), route_id:'L18', route_name:'Línea 18 (Alto Puno–Centro–Salcedo)', passenger_type:'adult',      passenger_label:'Adulto',        amount:1.00, legal_basis:'Ordenanza Municipal N.º 106-2026 — Tarifa plana urbana MPP' },
    { id:uuidv4(), route_id:'L18', route_name:'Línea 18 (Alto Puno–Centro–Salcedo)', passenger_type:'university', passenger_label:'Universitario', amount:0.50, legal_basis:'Ley de Medio Pasaje — Art. 29 (sancionado por Indecopi)' },
    { id:uuidv4(), route_id:'L18', route_name:'Línea 18 (Alto Puno–Centro–Salcedo)', passenger_type:'school',     passenger_label:'Escolar',       amount:0.50, legal_basis:'Ley de Medio Pasaje — Educación básica regular' },
    { id:uuidv4(), route_id:'L22', route_name:'Línea 22 (Terminal–Puerto Muelle)',   passenger_type:'adult',      passenger_label:'Adulto',        amount:1.00, legal_basis:'Ordenanza Municipal N.º 106-2026 — Tarifa plana urbana MPP' },
    { id:uuidv4(), route_id:'L22', route_name:'Línea 22 (Terminal–Puerto Muelle)',   passenger_type:'university', passenger_label:'Universitario', amount:0.50, legal_basis:'Ley de Medio Pasaje — Art. 29' },
    { id:uuidv4(), route_id:'L22', route_name:'Línea 22 (Terminal–Puerto Muelle)',   passenger_type:'school',     passenger_label:'Escolar',       amount:0.50, legal_basis:'Ley de Medio Pasaje — Educación básica regular' },
    { id:uuidv4(), route_id:'AERO', route_name:'Lanzadera Aeropuerto Juliaca → Puno', passenger_type:'adult',    passenger_label:'Adulto',        amount:6.00, legal_basis:'Tarifa interurbana regulada MTC — Tramo Juliaca-Puno' },
    { id:uuidv4(), route_id:'LAKE', route_name:'Lancha Turística (Muelle → Uros)',   passenger_type:'adult',      passenger_label:'Adulto',        amount:15.00, legal_basis:'DIRCETUR Puno — Tarifa turística lacustre ida y vuelta' },
    { id:uuidv4(), route_id:'LAKE', route_name:'Lancha Turística (Muelle → Uros)',   passenger_type:'university', passenger_label:'Universitario', amount:10.00, legal_basis:'DIRCETUR Puno — Descuento con carnet universitario' },
  ];
  await db('fares').insert(fares);

  // ── SCHEDULES ────────────────────────────────
  const schedules = [
    { id:uuidv4(), unit:'Sprinter Z9P-312',              corridor:'Aeropuerto Juliaca → Plaza Puno → Muelle',         departure_time:'14:45', sync_info:'Vuelo LA2091 aterrizaje 14:20',  fare_amount:6.00,  fare_label:'S/ 6.00',  available_seats:7,  total_seats:12 },
    { id:uuidv4(), unit:'Lancha Solar "Inti Titicaca"',  corridor:'Muelle Flotante Puno → Islas Flotantes de los Uros', departure_time:'15:15', sync_info:'Conexión Lanzadera 14:45',      fare_amount:15.00, fare_label:'S/ 15.00', available_seats:12, total_seats:20 },
    { id:uuidv4(), unit:'Bus "Chullpa Express"',         corridor:'Plaza de Armas Puno → Complejo Sillustani',         departure_time:'15:30', sync_info:'Circuito Quechua Tarde',         fare_amount:12.00, fare_label:'S/ 12.00', available_seats:9,  total_seats:18 },
    { id:uuidv4(), unit:'Van "Aymara Sur"',              corridor:'Terminal Terrestre → Chucuito / Aramu Muru',        departure_time:'16:00', sync_info:'Frecuencia Regular',              fare_amount:8.00,  fare_label:'S/ 8.00',  available_seats:5,  total_seats:10 },
    { id:uuidv4(), unit:'Lancha "Titicaca Star"',        corridor:'Muelle Flotante Puno → Isla Taquile',               departure_time:'08:00', sync_info:'Circuito Día Completo',           fare_amount:25.00, fare_label:'S/ 25.00', available_seats:15, total_seats:20 },
    { id:uuidv4(), unit:'Van "Capachica Express"',       corridor:'Plaza de Armas Puno → Llachón / Capachica',         departure_time:'07:30', sync_info:'Frecuencia Mañana',               fare_amount:10.00, fare_label:'S/ 10.00', available_seats:3,  total_seats:8  },
  ];
  await db('schedules').insert(schedules);

  // ── SAMPLE REPORTS ────────────────────────────
  const reports = [
    { id:uuidv4(), ticket_id:'DEN-2026-412', timestamp:'2026-11-27 13:18:00', plate:'Z4B-782', route:'Línea 18', company:'Emp. 18 de Febrero', infraction_type:'Recorte de ruta (no sube a Alto Puno/Salcedo)', status:'Pendiente' },
    { id:uuidv4(), ticket_id:'DEN-2026-411', timestamp:'2026-11-27 12:45:00', plate:'A9K-105', route:'Línea 22', company:'Consorcio Línea 22',  infraction_type:'Cobro excesivo > S/ 1.00',                     status:'Pendiente' },
    { id:uuidv4(), ticket_id:'DEN-2026-409', timestamp:'2026-11-27 11:30:00', plate:'X2M-419', route:'Línea 18', company:'Emp. 18 de Febrero', infraction_type:'Negativa de medio pasaje',                       status:'Acta Emitida' },
    { id:uuidv4(), ticket_id:'DEN-2026-405', timestamp:'2026-11-27 10:12:00', plate:'V3T-890', route:'Línea 22', company:'Consorcio Línea 22',  infraction_type:'Exceso de velocidad / Temeridad',                status:'Pendiente' },
  ];
  await db('reports').insert(reports);

  console.log('✅ Seed complete — routes, vehicles, fares, schedules, reports loaded.');
}

module.exports = { seedIfEmpty };
