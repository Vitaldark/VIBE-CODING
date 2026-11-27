const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/', async (req, res) => {
  try {
    const routes = await db('routes').where('active', 1);
    const parsed = routes.map(r => ({ ...r, path: JSON.parse(r.path_json), dashed: r.dashed === 1 }));
    res.json({ success: true, data: parsed });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/:code', async (req, res) => {
  try {
    const route = await db('routes').where('code', req.params.code).first();
    if (!route) return res.status(404).json({ success: false, error: 'Route not found' });
    res.json({ success: true, data: { ...route, path: JSON.parse(route.path_json), dashed: route.dashed === 1 } });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
