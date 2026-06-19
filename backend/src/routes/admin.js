const express = require('express');
const r = express.Router();
const { pool } = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');

// Admin: Get all users
r.get('/users', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;
    const where = search ? "WHERE role = 'customer' AND (name LIKE ? OR email LIKE ?)" : "WHERE role = 'customer'";
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const [users] = await pool.query(`SELECT id, name, email, phone, is_active, created_at FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`, [...params, parseInt(limit), offset]);
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM users ${where}`, params);
    res.json({ success: true, data: { users, pagination: { page: parseInt(page), total: count } } });
  } catch (e) { next(e); }
});

// Admin: Toggle user status
r.patch('/users/:id/toggle', authenticate, authorize('super_admin'), async (req, res, next) => {
  try {
    await pool.query('UPDATE users SET is_active = !is_active WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User status updated' });
  } catch (e) { next(e); }
});

// Admin: Get/update site settings
r.get('/settings', authenticate, authorize('admin', 'super_admin'), async (req, res, next) => {
  try {
    const [settings] = await pool.query('SELECT * FROM site_settings ORDER BY group_name, setting_key');
    const grouped = settings.reduce((acc, s) => {
      if (!acc[s.group_name]) acc[s.group_name] = {};
      acc[s.group_name][s.setting_key] = s.setting_value;
      return acc;
    }, {});
    res.json({ success: true, data: { settings: grouped } });
  } catch (e) { next(e); }
});

r.put('/settings', authenticate, authorize('super_admin'), async (req, res, next) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await pool.query('UPDATE site_settings SET setting_value = ? WHERE setting_key = ?', [value, key]);
    }
    res.json({ success: true, message: 'Settings updated' });
  } catch (e) { next(e); }
});

module.exports = r;
