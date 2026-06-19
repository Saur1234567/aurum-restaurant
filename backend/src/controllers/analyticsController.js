const { pool } = require('../config/database');

// GET /api/analytics/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const thisMonth = today.slice(0, 7);
    const lastMonth = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);

    // Today's stats
    const [[todayOrders]] = await pool.query(
      "SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue FROM orders WHERE DATE(created_at) = ? AND status != 'cancelled'",
      [today]
    );
    const [[todayReservations]] = await pool.query(
      "SELECT COUNT(*) AS count FROM reservations WHERE date = ? AND status != 'cancelled'",
      [today]
    );

    // Monthly revenue
    const [[thisMonthRevenue]] = await pool.query(
      "SELECT COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders FROM orders WHERE DATE_FORMAT(created_at, '%Y-%m') = ? AND status != 'cancelled'",
      [thisMonth]
    );
    const [[lastMonthRevenue]] = await pool.query(
      "SELECT COALESCE(SUM(total), 0) AS revenue FROM orders WHERE DATE_FORMAT(created_at, '%Y-%m') = ? AND status != 'cancelled'",
      [lastMonth]
    );

    // Revenue growth
    const revenueGrowth = lastMonthRevenue.revenue > 0
      ? (((thisMonthRevenue.revenue - lastMonthRevenue.revenue) / lastMonthRevenue.revenue) * 100).toFixed(1)
      : 100;

    // Total stats
    const [[totalUsers]] = await pool.query("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'");
    const [[totalOrders]] = await pool.query("SELECT COUNT(*) AS count FROM orders WHERE status != 'cancelled'");
    const [[avgRating]] = await pool.query("SELECT ROUND(AVG(rating), 1) AS avg FROM reviews WHERE is_approved = TRUE");
    const [[pendingReservations]] = await pool.query("SELECT COUNT(*) AS count FROM reservations WHERE status = 'pending'");

    // Revenue last 7 days
    const [weeklyRevenue] = await pool.query(
      `SELECT DATE(created_at) AS date, COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders
       FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) AND status != 'cancelled'
       GROUP BY DATE(created_at) ORDER BY date ASC`
    );

    // Revenue last 12 months
    const [monthlyRevenue] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
       COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders
       FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH) AND status != 'cancelled'
       GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month ASC`
    );

    // Top menu items
    const [topItems] = await pool.query(
      `SELECT m.name, m.price, m.image, SUM(oi.quantity) AS total_sold,
       SUM(oi.subtotal) AS total_revenue
       FROM order_items oi
       JOIN menu_items m ON oi.menu_item_id = m.id
       JOIN orders o ON oi.order_id = o.id
       WHERE o.status != 'cancelled' AND o.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY oi.menu_item_id
       ORDER BY total_sold DESC LIMIT 5`
    );

    // Orders by status
    const [ordersByStatus] = await pool.query(
      "SELECT status, COUNT(*) AS count FROM orders GROUP BY status"
    );

    // Recent orders
    const [recentOrders] = await pool.query(
      `SELECT o.id, o.order_number, o.type, o.total, o.status, o.created_at, u.name AS user_name
       FROM orders o LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC LIMIT 5`
    );

    // Recent reservations
    const [recentReservations] = await pool.query(
      'SELECT * FROM reservations ORDER BY created_at DESC LIMIT 5'
    );

    res.json({
      success: true,
      data: {
        today: {
          orders: todayOrders.count,
          revenue: parseFloat(todayOrders.revenue),
          reservations: todayReservations.count,
        },
        monthly: {
          revenue: parseFloat(thisMonthRevenue.revenue),
          orders: thisMonthRevenue.orders,
          revenueGrowth: parseFloat(revenueGrowth),
        },
        totals: {
          users: totalUsers.count,
          orders: totalOrders.count,
          avgRating: parseFloat(avgRating.avg) || 0,
          pendingReservations: pendingReservations.count,
        },
        charts: { weeklyRevenue, monthlyRevenue, ordersByStatus },
        topItems,
        recentOrders,
        recentReservations,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/revenue
exports.getRevenue = async (req, res, next) => {
  try {
    const { period = 'monthly', year = new Date().getFullYear() } = req.query;

    let query;
    if (period === 'daily') {
      [query] = await pool.query(
        `SELECT DATE(created_at) AS period, SUM(total) AS revenue, COUNT(*) AS orders
         FROM orders WHERE YEAR(created_at) = ? AND status != 'cancelled'
         GROUP BY DATE(created_at) ORDER BY period`,
        [year]
      );
    } else if (period === 'weekly') {
      [query] = await pool.query(
        `SELECT YEARWEEK(created_at) AS period, SUM(total) AS revenue, COUNT(*) AS orders
         FROM orders WHERE YEAR(created_at) = ? AND status != 'cancelled'
         GROUP BY YEARWEEK(created_at) ORDER BY period`,
        [year]
      );
    } else {
      [query] = await pool.query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m') AS period, SUM(total) AS revenue, COUNT(*) AS orders
         FROM orders WHERE YEAR(created_at) = ? AND status != 'cancelled'
         GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY period`,
        [year]
      );
    }

    res.json({ success: true, data: { revenue: query } });
  } catch (error) {
    next(error);
  }
};
