const express = require('express');
const r = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

r.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    const where = category ? 'WHERE category = ? AND is_active = TRUE' : 'WHERE is_active = TRUE';
    const params = category ? [category] : [];
    const [items] = await pool.query(`SELECT * FROM gallery ${where} ORDER BY display_order ASC, created_at DESC`, params);
    res.json({ success: true, data: { items } });
  } catch (e) { next(e); }
});

r.post('/', authenticate, authorize('admin', 'super_admin'), upload.single('image'), async (req, res, next) => {
  try {
    const { title, description, category, display_order } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    if (!image) return res.status(400).json({ success: false, message: 'Image is required' });
    const [result] = await pool.query('INSERT INTO gallery (title, description, image, category, display_order) VALUES (?, ?, ?, ?, ?)',
      [title, description, image, category || 'food', display_order || 0]);
    res.status(201).json({ success: true, data: { id: result.insertId } });
  } catch (e) { next(e); }
});

r.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    await pool.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Image deleted' });
  } catch (e) { next(e); }
});

module.exports = r;
