const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/', async (req, res) => {
  try {
    const { route } = req.query;
    let q = db('vehicles').where('status', 'active');
    if (route && route !== 'all') q = q.where('route_code', route);
    const vehicles = await q;
    res.json({ success: true, data: vehicles });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const v = await db('vehicles').where('id', req.params.id).orWhere('plate', req.params.id).first();
    if (!v) return res.status(404).json({ success: false, error: 'Vehicle not found' });
    res.json({ success: true, data: v });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
