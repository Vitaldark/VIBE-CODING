const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/dashboard/stats — All KPIs for Municipal Control Center
router.get('/stats', (req, res) => {
  try {
    const totalReports = db.prepare('SELECT COUNT(*) as count FROM reports').get().count;
    const pendingReports = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'Pendiente'").get().count;
    const issuedActas = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'Acta Emitida'").get().count;

    const totalVehicles = db.prepare("SELECT COUNT(*) as count FROM vehicles WHERE status = 'active'").get().count;

    const byType = db.prepare(`
      SELECT infraction_type as type, COUNT(*) as count 
      FROM reports GROUP BY infraction_type ORDER BY count DESC
    `).all();

    const byRoute = db.prepare(`
      SELECT route, COUNT(*) as count 
      FROM reports GROUP BY route ORDER BY count DESC
    `).all();

    // Simulated adherence data (realistic for Puno)
    const fleetStats = [
      { name: 'Empresa 18 de Febrero (L18)',  gpsSignal: '98%', adherence: 76, activeUnits: '16/18', color: '#2563eb' },
      { name: 'Consorcio Línea 22 (L22)',      gpsSignal: '95%', adherence: 88, activeUnits: '14/15', color: '#16a34a' },
      { name: 'Turismo Titicaca Express (AERO)', gpsSignal: '100%', adherence: 99, activeUnits: '8/8',   color: '#d97706' },
      { name: 'Asoc. Lacustre Uros-Taquile (LAKE)', gpsSignal: '94%', adherence: 94, activeUnits: '9/9',   color: '#0891b2' },
    ];

    // Demand by hour (simulated realistic data)
    const demandHourly = [
      { hour: '06:00', urban: 320, tourist: 20 },
      { hour: '07:00', urban: 580, tourist: 45 },
      { hour: '08:00', urban: 720, tourist: 180 },
      { hour: '09:00', urban: 650, tourist: 320 },
      { hour: '10:00', urban: 490, tourist: 410 },
      { hour: '11:00', urban: 420, tourist: 380 },
      { hour: '12:00', urban: 530, tourist: 290 },
      { hour: '13:00', urban: 480, tourist: 220 },
      { hour: '14:00', urban: 560, tourist: 350 },
      { hour: '15:00', urban: 620, tourist: 420 },
      { hour: '16:00', urban: 700, tourist: 280 },
      { hour: '17:00', urban: 780, tourist: 150 },
      { hour: '18:00', urban: 690, tourist: 80  },
    ];

    res.json({
      success: true,
      data: {
        reports: { total: totalReports, pending: pendingReports, issued: issuedActas },
        vehicles: { total: totalVehicles, transmitting: Math.round(totalVehicles * 0.94), coverage: '94%' },
        peripheralCompliance: 82,
        travelTimeImprovement: '-18%',
        byType,
        byRoute,
        fleetStats,
        demandHourly,
        lakeTiticaca: { level: '3,809.58 msnm', deficit: '-0.42m', canalCalado: '2.8m', muelleStatus: 'Operativo — Ext. 200m' },
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
