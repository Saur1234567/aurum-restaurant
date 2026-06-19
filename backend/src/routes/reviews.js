// reviews.js
const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, is_featured } = req.query;
    const offset = (page - 1) * limit;
    const conditions = ['r.is_approved = TRUE'];
    if (is_featured === 'true') conditions.push('r.is_featured = TRUE');
    const where = `WHERE ${conditions.join(' AND ')}`;
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS user_name, u.avatar FROM reviews r LEFT JOIN users u ON r.user_id = u.id ${where} ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM reviews r ${where}`);
    res.json({ success: true, data: { reviews, pagination: { page: parseInt(page), limit: parseInt(limit), total: count } } });
  } catch (e) { next(e); }
});

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { name, email, rating, title, comment, food_rating, service_rating, ambience_rating, menu_item_id, order_id } = req.body;
    if (!rating || !comment) return res.status(400).json({ success: false, message: 'Rating and comment are required' });
    const [result] = await pool.query(
      'INSERT INTO reviews (user_id, name, email, rating, title, comment, food_rating, service_rating, ambience_rating, menu_item_id, order_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user?.id || null, name || req.user?.name, email || req.user?.email, rating, title, comment, food_rating || null, service_rating || null, ambience_rating || null, menu_item_id || null, order_id || null]
    );
    res.status(201).json({ success: true, message: 'Review submitted! It will appear after approval.', data: { id: result.insertId } });
  } catch (e) { next(e); }
});

router.get('/admin', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const { is_approved, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    if (is_approved !== undefined) { conditions.push('r.is_approved = ?'); params.push(is_approved === 'true'); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS user_name FROM reviews r LEFT JOIN users u ON r.user_id = u.id ${where} ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM reviews r ${where}`, params);
    res.json({ success: true, data: { reviews, pagination: { page: parseInt(page), limit: parseInt(limit), total: count } } });
  } catch (e) { next(e); }
});

router.patch('/:id/approve', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    await pool.query('UPDATE reviews SET is_approved = TRUE WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Review approved' });
  } catch (e) { next(e); }
});

router.patch('/:id/reply', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const { reply } = req.body;
    await pool.query('UPDATE reviews SET admin_reply = ?, admin_replied_at = NOW() WHERE id = ?', [reply, req.params.id]);
    res.json({ success: true, message: 'Reply added' });
  } catch (e) { next(e); }
});

router.delete('/:id', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Review deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
