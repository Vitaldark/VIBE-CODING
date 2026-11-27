const express = require('express');
const router = express.Router();
const { db } = require('../db/database');

router.get('/', async (req, res) => {
  try {
    const schedules = await db('schedules').orderBy('departure_time');
    res.json({ success: true, data: schedules });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.patch('/:id/seats', async (req, res) => {
  try {
    const { available_seats } = req.body;
    await db('schedules').where('id', req.params.id).update({ available_seats });
    const updated = await db('schedules').where('id', req.params.id).first();
    res.json({ success: true, data: updated });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
