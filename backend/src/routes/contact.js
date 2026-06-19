const express = require('express');
const r = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

r.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) return res.status(400).json({ success: false, message: 'Name, email and message are required' });
    await pool.query('INSERT INTO contacts (name, email, phone, subject, message, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone || null, subject || null, message, req.ip]);
    res.status(201).json({ success: true, message: 'Thank you! We will get back to you shortly.' });
  } catch (e) { next(e); }
});

r.get('/', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const where = status ? 'WHERE status = ?' : '';
    const params = status ? [status] : [];
    const [contacts] = await pool.query(`SELECT * FROM contacts ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...params, parseInt(limit), offset]);
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM contacts ${where}`, params);
    res.json({ success: true, data: { contacts, pagination: { page: parseInt(page), total: count } } });
  } catch (e) { next(e); }
});

r.patch('/:id/reply', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const { reply } = req.body;
    await pool.query("UPDATE contacts SET admin_reply = ?, replied_at = NOW(), status = 'replied' WHERE id = ?", [reply, req.params.id]);
    res.json({ success: true, message: 'Reply saved' });
  } catch (e) { next(e); }
});

module.exports = r;
