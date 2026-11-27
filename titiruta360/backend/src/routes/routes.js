const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/routes — All transit routes with path coordinates
router.get('/', (req, res) => {
  try {
    const routes = db.prepare('SELECT * FROM routes WHERE active = 1').all();
    const parsed = routes.map(r => ({
      ...r,
      path: JSON.parse(r.path_json),
      dashed: r.dashed === 1
    }));
    res.json({ success: true, data: parsed });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/routes/:code — Single route
router.get('/:code', (req, res) => {
  try {
    const route = db.prepare('SELECT * FROM routes WHERE code = ?').get(req.params.code);
    if (!route) return res.status(404).json({ success: false, error: 'Route not found' });
    res.json({ success: true, data: { ...route, path: JSON.parse(route.path_json), dashed: route.dashed === 1 } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
