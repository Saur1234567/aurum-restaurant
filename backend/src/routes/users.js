const express = require('express');
const r = express.Router();
const { authenticate } = require('../middleware/auth');
const { pool } = require('../config/database');

r.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const [[{ orders }]] = await pool.query("SELECT COUNT(*) AS orders FROM orders WHERE user_id = ? AND status != 'cancelled'", [req.user.id]);
    const [[{ reservations }]] = await pool.query("SELECT COUNT(*) AS reservations FROM reservations WHERE user_id = ? AND status != 'cancelled'", [req.user.id]);
    const [[{ spent }]] = await pool.query("SELECT COALESCE(SUM(total), 0) AS spent FROM orders WHERE user_id = ? AND payment_status = 'paid'", [req.user.id]);
    const [recentOrders] = await pool.query(
      `SELECT o.*, GROUP_CONCAT(oi.name SEPARATOR ', ') AS item_names FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC LIMIT 5`,
      [req.user.id]
    );
    const [upcomingReservations] = await pool.query(
      "SELECT * FROM reservations WHERE user_id = ? AND date >= CURDATE() AND status NOT IN ('cancelled', 'completed') ORDER BY date ASC, time ASC LIMIT 3",
      [req.user.id]
    );
    res.json({ success: true, data: { stats: { orders, reservations, spent: parseFloat(spent) }, recentOrders, upcomingReservations } });
  } catch (e) { next(e); }
});

module.exports = r;
