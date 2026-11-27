const knex = require('knex');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './titiruta360.db';

const db = knex({
  client: 'sqlite3',
  connection: { filename: path.resolve(DB_PATH) },
  useNullAsDefault: true,
  pool: { min: 1, max: 1 }
});

// ─────────────────────────────────────────────
// CREATE TABLES (idempotent)
// ─────────────────────────────────────────────
async function initDb() {
  // routes
  const hasRoutes = await db.schema.hasTable('routes');
  if (!hasRoutes) {
    await db.schema.createTable('routes', t => {
      t.string('id').primary();
      t.string('code').notNullable().unique();
      t.string('name').notNullable();
      t.string('company').notNullable();
      t.string('color').notNullable();
      t.integer('dashed').notNullable().defaultTo(0);
      t.text('path_json').notNullable();
      t.integer('active').notNullable().defaultTo(1);
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  // vehicles
  const hasVehicles = await db.schema.hasTable('vehicles');
  if (!hasVehicles) {
    await db.schema.createTable('vehicles', t => {
      t.string('id').primary();
      t.string('plate').notNullable().unique();
      t.string('route_code').notNullable();
      t.string('company').notNullable();
      t.string('type').notNullable().defaultTo('bus');
      t.float('lat').notNullable();
      t.float('lng').notNullable();
      t.float('speed').notNullable().defaultTo(0);
      t.integer('occupancy').notNullable().defaultTo(0);
      t.integer('capacity').notNullable().defaultTo(20);
      t.string('status').notNullable().defaultTo('active');
      t.float('heading').notNullable().defaultTo(0);
      t.integer('path_index').notNullable().defaultTo(0);
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  // fares
  const hasFares = await db.schema.hasTable('fares');
  if (!hasFares) {
    await db.schema.createTable('fares', t => {
      t.string('id').primary();
      t.string('route_id').notNullable();
      t.string('route_name').notNullable();
      t.string('passenger_type').notNullable();
      t.string('passenger_label').notNullable();
      t.float('amount').notNullable();
      t.string('legal_basis').notNullable();
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  // reports
  const hasReports = await db.schema.hasTable('reports');
  if (!hasReports) {
    await db.schema.createTable('reports', t => {
      t.string('id').primary();
      t.string('ticket_id').notNullable().unique();
      t.timestamp('timestamp').defaultTo(db.fn.now());
      t.string('plate').notNullable();
      t.string('route').notNullable();
      t.string('company').defaultTo('');
      t.string('infraction_type').notNullable();
      t.string('status').notNullable().defaultTo('Pendiente');
      t.text('notes').defaultTo('');
      t.timestamp('resolved_at').nullable();
    });
  }

  // schedules
  const hasSchedules = await db.schema.hasTable('schedules');
  if (!hasSchedules) {
    await db.schema.createTable('schedules', t => {
      t.string('id').primary();
      t.string('unit').notNullable();
      t.string('corridor').notNullable();
      t.string('departure_time').notNullable();
      t.string('sync_info').notNullable();
      t.float('fare_amount').notNullable();
      t.string('fare_label').notNullable();
      t.integer('available_seats').notNullable().defaultTo(10);
      t.integer('total_seats').notNullable().defaultTo(20);
      t.timestamp('created_at').defaultTo(db.fn.now());
    });
  }

  // geofence_alerts
  const hasAlerts = await db.schema.hasTable('geofence_alerts');
  if (!hasAlerts) {
    await db.schema.createTable('geofence_alerts', t => {
      t.string('id').primary();
      t.string('vehicle_id').notNullable();
      t.string('plate').notNullable();
      t.string('alert_type').notNullable();
      t.text('description').notNullable();
      t.float('lat').nullable();
      t.float('lng').nullable();
      t.timestamp('timestamp').defaultTo(db.fn.now());
      t.integer('resolved').notNullable().defaultTo(0);
    });
  }

  console.log('✅ Database tables ready');
}

module.exports = { db, initDb };
