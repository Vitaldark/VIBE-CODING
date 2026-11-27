require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { seedIfEmpty } = require('./db/seed');
const { startGPSSimulation } = require('./socket/gpsSimulator');

// Routes
const vehiclesRouter    = require('./routes/vehicles');
const reportsRouter     = require('./routes/reports');
const faresRouter       = require('./routes/fares');
const routesRouter      = require('./routes/routes');
const intermodalRouter  = require('./routes/intermodal');
const schedulesRouter   = require('./routes/schedules');
const dashboardRouter   = require('./routes/dashboard');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// ─────────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─────────────────────────────────────────────
// REST API ROUTES
// ─────────────────────────────────────────────
app.use('/api/vehicles',   vehiclesRouter);
app.use('/api/reports',    reportsRouter);
app.use('/api/fares',      faresRouter);
app.use('/api/routes',     routesRouter);
app.use('/api/intermodal', intermodalRouter);
app.use('/api/schedules',  schedulesRouter);
app.use('/api/dashboard',  dashboardRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'TitiRuta 360 API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

// ─────────────────────────────────────────────
// SOCKET.IO — Real-time events
// ─────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Client submits a report from the citizen app
  socket.on('report:submit', (data) => {
    // Broadcast to all clients (municipal dashboard) in real-time
    io.emit('report:new', { ...data, timestamp: new Date().toISOString() });
    console.log(`📢 New citizen report received: ${data.ticket_id}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   TitiRuta 360 — Backend Server           ║');
  console.log('║   Movilidad Inteligente Región Puno        ║');
  console.log('╚═══════════════════════════════════════════╝');
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 Socket.io ready for real-time connections\n`);

  // Seed database on first run
  seedIfEmpty();

  // Start GPS simulation
  startGPSSimulation(io);
});

module.exports = { app, io };
