const { pool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const generateReservationNumber = () => {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  return `AUR-${dateStr}-${random}`;
};

// POST /api/reservations
exports.create = async (req, res, next) => {
  try {
    const { name, email, phone, date, time, guests, occasion, special_requests } = req.body;
    const user_id = req.user?.id || null;
    const reservation_number = generateReservationNumber();

    // Check table availability
    const [existing] = await pool.query(
      `SELECT COUNT(*) AS count FROM reservations
       WHERE date = ? AND time BETWEEN SUBTIME(?, '01:30:00') AND ADDTIME(?, '01:30:00')
       AND status NOT IN ('cancelled', 'no_show')`,
      [date, time, time]
    );

    const [tables] = await pool.query(
      'SELECT COUNT(*) AS count FROM restaurant_tables WHERE capacity >= ? AND is_active = TRUE',
      [guests]
    );

    if (existing[0].count >= tables[0].count) {
      return res.status(409).json({
        success: false,
        message: 'No tables available for the selected date, time and party size. Please choose a different time.',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO reservations (user_id, reservation_number, name, email, phone, date, time, guests, occasion, special_requests)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, reservation_number, name, email, phone, date, time, guests, occasion || null, special_requests || null]
    );

    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      message: `Reservation confirmed! Your booking number is ${reservation_number}.`,
      data: { reservation: rows[0] },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservations (User's own)
exports.getMine = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [reservations] = await pool.query(
      'SELECT * FROM reservations WHERE user_id = ? ORDER BY date DESC, time DESC LIMIT ? OFFSET ?',
      [req.user.id, parseInt(limit), offset]
    );

    const [total] = await pool.query(
      'SELECT COUNT(*) AS count FROM reservations WHERE user_id = ?',
      [req.user.id]
    );

    res.json({
      success: true,
      data: {
        reservations,
        pagination: { page: parseInt(page), limit: parseInt(limit), total: total[0].count },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservations/:id
exports.getOne = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Reservation not found' });

    const reservation = rows[0];
    if (req.user && req.user.role === 'customer' && reservation.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: { reservation } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reservations/:id/cancel
exports.cancel = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Reservation not found' });

    const reservation = rows[0];
    if (req.user.role === 'customer' && reservation.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    if (['cancelled', 'completed'].includes(reservation.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${reservation.status} reservation` });
    }

    await pool.query(
      'UPDATE reservations SET status = "cancelled", cancelled_at = NOW(), cancellation_reason = ? WHERE id = ?',
      [reason || null, req.params.id]
    );

    res.json({ success: true, message: 'Reservation cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservations (Admin)
exports.getAll = async (req, res, next) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const params = [];

    if (status) { conditions.push('r.status = ?'); params.push(status); }
    if (date) { conditions.push('r.date = ?'); params.push(date); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [reservations] = await pool.query(
      `SELECT r.*, u.email AS user_email FROM reservations r
       LEFT JOIN users u ON r.user_id = u.id
       ${where}
       ORDER BY r.date DESC, r.time ASC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [total] = await pool.query(`SELECT COUNT(*) AS count FROM reservations r ${where}`, params);

    res.json({
      success: true,
      data: {
        reservations,
        pagination: { page: parseInt(page), limit: parseInt(limit), total: total[0].count },
      },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reservations/:id/status (Admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes, table_number } = req.body;
    const validStatuses = ['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    await pool.query(
      'UPDATE reservations SET status = ?, notes = ?, table_number = ?, confirmed_at = IF(? = "confirmed", NOW(), confirmed_at) WHERE id = ?',
      [status, notes || null, table_number || null, status, req.params.id]
    );

    res.json({ success: true, message: 'Reservation status updated' });
  } catch (error) {
    next(error);
  }
};
