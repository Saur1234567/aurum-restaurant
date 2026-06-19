const { pool } = require('../config/database');

const generateOrderNumber = () => {
  const now = new Date();
  const ts = now.getTime().toString().slice(-6);
  return `ORD-${ts}-${Math.random().toString(36).substr(2, 3).toUpperCase()}`;
};

// POST /api/orders
exports.create = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const { type, items, delivery_address, table_number, special_instructions, coupon_code, payment_method } = req.body;
    const user_id = req.user?.id || null;

    if (!items?.length) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }

    // Fetch items and calculate total
    let subtotal = 0;
    const enrichedItems = [];

    for (const item of items) {
      const [rows] = await conn.query(
        'SELECT id, name, price, is_available FROM menu_items WHERE id = ?',
        [item.menu_item_id]
      );
      if (!rows.length || !rows[0].is_available) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Item "${item.menu_item_id}" is not available` });
      }
      const menuItem = rows[0];
      const itemSubtotal = menuItem.price * item.quantity;
      subtotal += itemSubtotal;
      enrichedItems.push({ ...item, name: menuItem.name, price: menuItem.price, subtotal: itemSubtotal });
    }

    const taxRate = parseFloat(process.env.TAX_RATE || 5) / 100;
    const tax = subtotal * taxRate;
    const delivery_fee = type === 'delivery' ? parseFloat(process.env.DELIVERY_FEE || 50) : 0;
    let discount = 0;

    // Validate coupon
    if (coupon_code) {
      const [coupons] = await conn.query(
        'SELECT * FROM coupons WHERE code = ? AND is_active = TRUE AND (valid_until IS NULL OR valid_until > NOW()) AND (usage_limit IS NULL OR usage_count < usage_limit)',
        [coupon_code]
      );
      if (coupons.length) {
        const coupon = coupons[0];
        if (subtotal >= coupon.min_order_amount) {
          discount = coupon.discount_type === 'percentage'
            ? Math.min(subtotal * (coupon.discount_value / 100), coupon.max_discount || Infinity)
            : coupon.discount_value;
          await conn.query('UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?', [coupon.id]);
        }
      }
    }

    const total = subtotal + tax + delivery_fee - discount;
    const order_number = generateOrderNumber();

    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, order_number, type, subtotal, tax, delivery_fee, discount, total,
       coupon_code, payment_method, delivery_address, table_number, special_instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id, order_number, type || 'dine_in', subtotal, tax, delivery_fee, discount, total,
       coupon_code || null, payment_method || 'cash', delivery_address || null, table_number || null,
       special_instructions || null]
    );

    const orderId = orderResult.insertId;

    for (const item of enrichedItems) {
      await conn.query(
        'INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, subtotal, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [orderId, item.menu_item_id, item.name, item.price, item.quantity, item.subtotal, item.notes || null]
      );
    }

    await conn.commit();

    const [order] = await conn.query(
      `SELECT o.*, GROUP_CONCAT(oi.name SEPARATOR ', ') AS item_names
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = ?
       GROUP BY o.id`,
      [orderId]
    );

    res.status(201).json({
      success: true,
      message: `Order placed! Your order number is ${order_number}.`,
      data: { order: order[0] },
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

// GET /api/orders/mine
exports.getMine = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = ['o.user_id = ?'];
    const params = [req.user.id];

    if (status) { conditions.push('o.status = ?'); params.push(status); }

    const [orders] = await pool.query(
      `SELECT o.*, GROUP_CONCAT(oi.name SEPARATOR ', ') AS item_names
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE ${conditions.join(' AND ')}
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [total] = await pool.query(
      `SELECT COUNT(*) AS count FROM orders o WHERE ${conditions.join(' AND ')}`,
      params
    );

    res.json({
      success: true,
      data: { orders, pagination: { page: parseInt(page), limit: parseInt(limit), total: total[0].count } },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
exports.getOne = async (req, res, next) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (!orders.length) return res.status(404).json({ success: false, message: 'Order not found' });

    const order = orders[0];
    if (req.user.role === 'customer' && order.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const [items] = await pool.query(
      'SELECT oi.*, m.image FROM order_items oi LEFT JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id = ?',
      [req.params.id]
    );

    res.json({ success: true, data: { order, items } });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders (Admin)
exports.getAll = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20, date } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const params = [];

    if (status) { conditions.push('o.status = ?'); params.push(status); }
    if (type) { conditions.push('o.type = ?'); params.push(type); }
    if (date) { conditions.push('DATE(o.created_at) = ?'); params.push(date); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [orders] = await pool.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email,
       GROUP_CONCAT(oi.name SEPARATOR ', ') AS item_names
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       ${where}
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [total] = await pool.query(`SELECT COUNT(*) AS count FROM orders o ${where}`, params);

    res.json({
      success: true,
      data: { orders, pagination: { page: parseInt(page), limit: parseInt(limit), total: total[0].count } },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status (Admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });

    const extras = status === 'delivered' ? ', delivered_at = NOW()' : '';
    await pool.query(`UPDATE orders SET status = ?${extras} WHERE id = ?`, [status, req.params.id]);
    res.json({ success: true, message: 'Order status updated' });
  } catch (error) {
    next(error);
  }
};
