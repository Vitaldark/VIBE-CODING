const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/', async (req, res) => {
  try {
    const { route_id } = req.query;
    let q = db('fares').orderBy(['route_id', 'amount']);
    if (route_id) q = q.where('route_id', route_id);
    res.json({ success: true, data: await q });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/calculate', async (req, res) => {
  try {
    const { route_id, passenger_type } = req.body;
    if (!route_id || !passenger_type)
      return res.status(400).json({ success: false, error: 'route_id and passenger_type are required' });

    let fare = await db('fares').where({ route_id, passenger_type }).first();
    let note = null;
    if (!fare) {
      fare = await db('fares').where({ route_id, passenger_type: 'adult' }).first();
      note = 'Fallback to adult fare';
    }
    if (!fare) return res.status(404).json({ success: false, error: 'Fare not found for this route' });

    const warn = fare.amount <= 1.00
      ? `¡No aceptes cobros de S/ 1.50! La tarifa legal es S/ ${fare.amount.toFixed(2)}.`
      : null;

    res.json({ success: true, data: fare, overcharge_warning: warn, note });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
