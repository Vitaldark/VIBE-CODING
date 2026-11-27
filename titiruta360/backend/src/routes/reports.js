const express = require('express');
const router = express.Router();
const { db } = require('../db/database');
const { v4: uuidv4 } = require('uuid');

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let q = db('reports').orderBy('timestamp', 'desc');
    if (status && status !== 'all') q = q.where('status', status);
    const reports = await q;
    res.json({ success: true, data: reports, total: reports.length });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.get('/stats/summary', async (req, res) => {
  try {
    const [{ total }]   = await db('reports').count('id as total');
    const [{ pending }] = await db('reports').where('status', 'Pendiente').count('id as pending');
    const [{ issued }]  = await db('reports').where('status', 'Acta Emitida').count('id as issued');
    const byType = await db('reports').select('infraction_type').count('id as count').groupBy('infraction_type').orderBy('count', 'desc');
    res.json({ success: true, data: { total, pending, issued, byType } });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { plate, route, company, infraction_type, notes } = req.body;
    if (!plate || !route || !infraction_type)
      return res.status(400).json({ success: false, error: 'plate, route, and infraction_type are required' });

    const last = await db('reports').orderBy('rowid', 'desc').first();
    let nextNum = 413;
    if (last) {
      const parts = last.ticket_id.split('-');
      nextNum = parseInt(parts[parts.length - 1]) + 1;
    }
    const id        = uuidv4();
    const ticket_id = `DEN-2026-${nextNum}`;

    await db('reports').insert({ id, ticket_id, plate: plate.toUpperCase(), route, company: company || '', infraction_type, notes: notes || '' });
    const created = await db('reports').where('id', id).first();
    res.status(201).json({ success: true, data: created });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const valid = ['Pendiente', 'En Revisión', 'Acta Emitida', 'Archivado'];
    if (!valid.includes(status))
      return res.status(400).json({ success: false, error: `Status must be one of: ${valid.join(', ')}` });

    const update = { status };
    if (notes) update.notes = notes;
    if (status === 'Acta Emitida') update.resolved_at = new Date().toISOString();

    await db('reports').where('id', req.params.id).update(update);
    const updated = await db('reports').where('id', req.params.id).first();
    if (!updated) return res.status(404).json({ success: false, error: 'Report not found' });
    res.json({ success: true, data: updated });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
