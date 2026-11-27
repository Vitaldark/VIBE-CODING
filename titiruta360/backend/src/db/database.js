const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const DB_PATH = process.env.DB_PATH || './titiruta360.db';
const db = new Database(path.resolve(DB_PATH));

// Enable WAL mode for better concurrent performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─────────────────────────────────────────────
// CREATE TABLES
// ─────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS routes (
    id          TEXT PRIMARY KEY,
    code        TEXT NOT NULL UNIQUE,
    name        TEXT NOT NULL,
    company     TEXT NOT NULL,
    color       TEXT NOT NULL,
    dashed      INTEGER NOT NULL DEFAULT 0,
    path_json   TEXT NOT NULL,
    active      INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id          TEXT PRIMARY KEY,
    plate       TEXT NOT NULL UNIQUE,
    route_code  TEXT NOT NULL,
    company     TEXT NOT NULL,
    type        TEXT NOT NULL DEFAULT 'bus',
    lat         REAL NOT NULL,
    lng         REAL NOT NULL,
    speed       REAL NOT NULL DEFAULT 0,
    occupancy   INTEGER NOT NULL DEFAULT 0,
    capacity    INTEGER NOT NULL DEFAULT 20,
    status      TEXT NOT NULL DEFAULT 'active',
    heading     REAL NOT NULL DEFAULT 0,
    path_index  INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS fares (
    id              TEXT PRIMARY KEY,
    route_id        TEXT NOT NULL,
    route_name      TEXT NOT NULL,
    passenger_type  TEXT NOT NULL,
    passenger_label TEXT NOT NULL,
    amount          REAL NOT NULL,
    legal_basis     TEXT NOT NULL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reports (
    id              TEXT PRIMARY KEY,
    ticket_id       TEXT NOT NULL UNIQUE,
    timestamp       TEXT NOT NULL DEFAULT (datetime('now')),
    plate           TEXT NOT NULL,
    route           TEXT NOT NULL,
    company         TEXT NOT NULL DEFAULT '',
    infraction_type TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'Pendiente',
    notes           TEXT DEFAULT '',
    resolved_at     TEXT DEFAULT NULL
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id              TEXT PRIMARY KEY,
    unit            TEXT NOT NULL,
    corridor        TEXT NOT NULL,
    departure_time  TEXT NOT NULL,
    sync_info       TEXT NOT NULL,
    fare_amount     REAL NOT NULL,
    fare_label      TEXT NOT NULL,
    available_seats INTEGER NOT NULL DEFAULT 10,
    total_seats     INTEGER NOT NULL DEFAULT 20,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS geofence_alerts (
    id          TEXT PRIMARY KEY,
    vehicle_id  TEXT NOT NULL,
    plate       TEXT NOT NULL,
    alert_type  TEXT NOT NULL,
    description TEXT NOT NULL,
    lat         REAL,
    lng         REAL,
    timestamp   TEXT NOT NULL DEFAULT (datetime('now')),
    resolved    INTEGER NOT NULL DEFAULT 0
  );
`);

module.exports = db;
