const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/vehicles — All vehicles with current GPS position
router.get('/', (req, res) => {
  try {
    const { route } = req.query;
    let stmt;
    if (route && route !== 'all') {
      stmt = db.prepare('SELECT * FROM vehicles WHERE route_code = ? AND status = "active"');
      const vehicles = stmt.all(route);
      return res.json({ success: true, data: vehicles });
    }
    stmt = db.prepare('SELECT * FROM vehicles WHERE status = "active"');
    const vehicles = stmt.all();
    res.json({ success: true, data: vehicles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/vehicles/:id — Single vehicle detail
router.get('/:id', (req, res) => {
  try {
    const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? OR plate = ?')
      .get(req.params.id, req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, error: 'Vehicle not found' });
    res.json({ success: true, data: vehicle });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/vehicles/:id/position — Update GPS position (called by simulator)
router.patch('/:id/position', (req, res) => {
  try {
    const { lat, lng, speed, heading, occupancy, path_index } = req.body;
    db.prepare(`
      UPDATE vehicles SET lat=?, lng=?, speed=?, heading=?, occupancy=?, path_index=?
      WHERE id=?
    `).run(lat, lng, speed, heading, occupancy, path_index, req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
