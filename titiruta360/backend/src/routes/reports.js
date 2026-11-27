const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

// GET /api/reports — All reports with optional status filter
router.get('/', (req, res) => {
  try {
    const { status } = req.query;
    let reports;
    if (status && status !== 'all') {
      reports = db.prepare('SELECT * FROM reports WHERE status = ? ORDER BY timestamp DESC').all(status);
    } else {
      reports = db.prepare('SELECT * FROM reports ORDER BY timestamp DESC').all();
    }
    res.json({ success: true, data: reports, total: reports.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/reports — Submit a new citizen report
router.post('/', (req, res) => {
  try {
    const { plate, route, company, infraction_type, notes } = req.body;
    if (!plate || !route || !infraction_type) {
      return res.status(400).json({ success: false, error: 'plate, route, and infraction_type are required' });
    }

    const id = uuidv4();
    // Generate ticket like DEN-2026-XXX (sequential)
    const lastTicket = db.prepare("SELECT ticket_id FROM reports ORDER BY rowid DESC LIMIT 1").get();
    let nextNum = 413;
    if (lastTicket) {
      const parts = lastTicket.ticket_id.split('-');
      nextNum = parseInt(parts[parts.length - 1]) + 1;
    }
    const ticket_id = `DEN-2026-${nextNum}`;

    db.prepare(`
      INSERT INTO reports (id, ticket_id, plate, route, company, infraction_type, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, ticket_id, plate.toUpperCase(), route, company || '', infraction_type, notes || '');

    const newReport = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);
    res.status(201).json({ success: true, data: newReport });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /api/reports/:id/status — Update report status (issue summons)
router.patch('/:id/status', (req, res) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = ['Pendiente', 'En Revisión', 'Acta Emitida', 'Archivado'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const resolved_at = status === 'Acta Emitida' ? new Date().toISOString() : null;
    db.prepare(`
      UPDATE reports SET status=?, notes=COALESCE(?,notes), resolved_at=? WHERE id=?
    `).run(status, notes, resolved_at, req.params.id);

    const updated = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id);
    if (!updated) return res.status(404).json({ success: false, error: 'Report not found' });

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/reports/stats — Summary for dashboard
router.get('/stats/summary', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM reports').get().count;
    const pending = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'Pendiente'").get().count;
    const issued = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'Acta Emitida'").get().count;
    const byType = db.prepare(`
      SELECT infraction_type, COUNT(*) as count 
      FROM reports GROUP BY infraction_type ORDER BY count DESC
    `).all();

    res.json({ success: true, data: { total, pending, issued, byType } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
