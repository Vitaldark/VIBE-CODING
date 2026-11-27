const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/fares — All fares
router.get('/', (req, res) => {
  try {
    const { route_id } = req.query;
    let fares;
    if (route_id) {
      fares = db.prepare('SELECT * FROM fares WHERE route_id = ?').all(route_id);
    } else {
      fares = db.prepare('SELECT * FROM fares ORDER BY route_id, amount').all();
    }
    res.json({ success: true, data: fares });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/fares/calculate — Calculate fare for route + passenger type
router.post('/calculate', (req, res) => {
  try {
    const { route_id, passenger_type } = req.body;
    if (!route_id || !passenger_type) {
      return res.status(400).json({ success: false, error: 'route_id and passenger_type are required' });
    }

    const fare = db.prepare(
      'SELECT * FROM fares WHERE route_id = ? AND passenger_type = ?'
    ).get(route_id, passenger_type);

    if (!fare) {
      // Fallback to adult fare
      const fallback = db.prepare(
        "SELECT * FROM fares WHERE route_id = ? AND passenger_type = 'adult'"
      ).get(route_id);
      if (!fallback) return res.status(404).json({ success: false, error: 'Fare not found for this route' });
      return res.json({ success: true, data: fallback, note: 'Fallback to adult fare' });
    }

    // Check for overcharge warning
    const overchargeWarning = fare.amount <= 1.00
      ? `¡No aceptes cobros de S/ 1.50! La tarifa legal es S/ ${fare.amount.toFixed(2)}.`
      : null;

    res.json({
      success: true,
      data: fare,
      overcharge_warning: overchargeWarning
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
