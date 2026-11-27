require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const { db, initDb } = require('./db/database');
const { seedIfEmpty } = require('./db/seed');
const { startGPSSimulation } = require('./socket/gpsSimulator');

const vehiclesRouter   = require('./routes/vehicles');
const reportsRouter    = require('./routes/reports');
const faresRouter      = require('./routes/fares');
const routesRouter     = require('./routes/routes');
const intermodalRouter = require('./routes/intermodal');
const schedulesRouter  = require('./routes/schedules');
const dashboardRouter  = require('./routes/dashboard');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET','POST','PATCH'] } });

app.use(cors());
app.use(express.json());
app.use((req, _res, next) => { console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`); next(); });

app.use('/api/vehicles',   vehiclesRouter);
app.use('/api/reports',    reportsRouter);
app.use('/api/fares',      faresRouter);
app.use('/api/routes',     routesRouter);
app.use('/api/intermodal', intermodalRouter);
app.use('/api/schedules',  schedulesRouter);
app.use('/api/dashboard',  dashboardRouter);

app.get('/api/health', (_req, res) => res.json({ status:'ok', service:'TitiRuta 360 API', version:'1.0.0', timestamp: new Date().toISOString() }));
app.use((_req, res) => res.status(404).json({ success:false, error:'Endpoint not found' }));

io.on('connection', socket => {
  console.log(`🔌 Connected: ${socket.id}`);
  socket.on('report:submit', data => {
    io.emit('report:new', { ...data, timestamp: new Date().toISOString() });
  });
  socket.on('disconnect', () => console.log(`🔌 Disconnected: ${socket.id}`));
});

const PORT = process.env.PORT || 3001;

async function bootstrap() {
  await initDb();
  await seedIfEmpty();
  server.listen(PORT, () => {
    console.log('\n╔═══════════════════════════════════════════╗');
    console.log('║   TitiRuta 360 — Backend Server v1.0      ║');
    console.log('║   Movilidad Inteligente Región Puno        ║');
    console.log('╚═══════════════════════════════════════════╝');
    console.log(`\n🚀 http://localhost:${PORT}`);
    console.log('📡 Socket.io GPS streaming active\n');
    startGPSSimulation(io);
  });
}

bootstrap().catch(err => { console.error('Fatal startup error:', err); process.exit(1); });
