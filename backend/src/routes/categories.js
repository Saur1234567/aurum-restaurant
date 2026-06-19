const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', async (req, res, next) => {
  try {
    const [categories] = await pool.query(
      `SELECT c.*, COUNT(m.id) AS item_count FROM categories c
       LEFT JOIN menu_items m ON c.id = m.category_id AND m.is_available = TRUE
       WHERE c.is_active = TRUE GROUP BY c.id ORDER BY c.display_order ASC`
    );
    res.json({ success: true, data: { categories } });
  } catch (e) { next(e); }
});

router.post('/', authenticate, authorize('admin', 'super_admin'), upload.single('image'), async (req, res, next) => {
  try {
    const { name, slug, description, icon, display_order } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description, image, icon, display_order) VALUES (?, ?, ?, ?, ?, ?)',
      [name, slug, description, image, icon, display_order || 0]
    );
    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: { category: rows[0] } });
  } catch (e) { next(e); }
});

router.put('/:id', authenticate, authorize('admin', 'super_admin'), upload.single('image'), async (req, res, next) => {
  try {
    const { name, slug, description, icon, display_order, is_active } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;
    const fields = { name, slug, description, icon, display_order, is_active };
    if (image) fields.image = image;
    const updates = Object.entries(fields).filter(([, v]) => v !== undefined).map(([k]) => `${k} = ?`);
    const values = Object.entries(fields).filter(([, v]) => v !== undefined).map(([, v]) => v);
    await pool.query(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, [...values, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: { category: rows[0] } });
  } catch (e) { next(e); }
});

router.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    await pool.query('UPDATE categories SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deactivated' });
  } catch (e) { next(e); }
});

module.exports = router;
