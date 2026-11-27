const express = require('express');
const router = express.Router();
const db = require('../db/database');

// GET /api/schedules — All departure schedules
router.get('/', (req, res) => {
  try {
    const schedules = db.prepare('SELECT * FROM schedules ORDER BY departure_time ASC').all();
    res.json({ success: true, data: schedules });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/schedules/:id/seats — Update available seats
router.patch('/:id/seats', (req, res) => {
  try {
    const { available_seats } = req.body;
    db.prepare('UPDATE schedules SET available_seats = ? WHERE id = ?').run(available_seats, req.params.id);
    const updated = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
