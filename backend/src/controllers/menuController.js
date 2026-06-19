const { pool } = require('../config/database');

// GET /api/menu - Get all menu items
exports.getAll = async (req, res, next) => {
  try {
    const {
      category, search, is_featured, is_best_seller, is_chef_special,
      is_vegetarian, is_vegan, is_gluten_free, spice_level,
      min_price, max_price, sort = 'display_order', order = 'ASC',
      page = 1, limit = 20,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = ['m.is_available = TRUE'];
    const params = [];

    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }
    if (search) {
      conditions.push('(m.name LIKE ? OR m.description LIKE ? OR m.tags LIKE ?)');
      const s = `%${search}%`;
      params.push(s, s, s);
    }
    if (is_featured === 'true') { conditions.push('m.is_featured = TRUE'); }
    if (is_best_seller === 'true') { conditions.push('m.is_best_seller = TRUE'); }
    if (is_chef_special === 'true') { conditions.push('m.is_chef_special = TRUE'); }
    if (is_vegetarian === 'true') { conditions.push('m.is_vegetarian = TRUE'); }
    if (is_vegan === 'true') { conditions.push('m.is_vegan = TRUE'); }
    if (is_gluten_free === 'true') { conditions.push('m.is_gluten_free = TRUE'); }
    if (spice_level) { conditions.push('m.spice_level = ?'); params.push(spice_level); }
    if (min_price) { conditions.push('m.price >= ?'); params.push(parseFloat(min_price)); }
    if (max_price) { conditions.push('m.price <= ?'); params.push(parseFloat(max_price)); }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const validSorts = ['display_order', 'price', 'name', 'rating_avg', 'created_at'];
    const sortField = validSorts.includes(sort) ? `m.${sort}` : 'm.display_order';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const [items] = await pool.query(
      `SELECT m.*, c.name AS category_name, c.slug AS category_slug
       FROM menu_items m
       LEFT JOIN categories c ON m.category_id = c.id
       ${whereClause}
       ORDER BY ${sortField} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [total] = await pool.query(
      `SELECT COUNT(*) AS count FROM menu_items m
       LEFT JOIN categories c ON m.category_id = c.id
       ${whereClause}`,
      params
    );

    res.json({
      success: true,
      data: {
        items,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].count,
          pages: Math.ceil(total[0].count / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/menu/:slug
exports.getOne = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.*, c.name AS category_name, c.slug AS category_slug
       FROM menu_items m
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.slug = ? AND m.is_available = TRUE`,
      [req.params.slug]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    // Get reviews for this item
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS user_name FROM reviews r
       LEFT JOIN users u ON r.user_id = u.id
       WHERE r.menu_item_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC LIMIT 5`,
      [rows[0].id]
    );

    // Get related items
    const [related] = await pool.query(
      `SELECT id, name, slug, price, image, rating_avg, is_best_seller, is_chef_special
       FROM menu_items
       WHERE category_id = ? AND id != ? AND is_available = TRUE
       LIMIT 4`,
      [rows[0].category_id, rows[0].id]
    );

    res.json({ success: true, data: { item: rows[0], reviews, related } });
  } catch (error) {
    next(error);
  }
};

// GET /api/menu/featured
exports.getFeatured = async (req, res, next) => {
  try {
    const [items] = await pool.query(
      `SELECT m.*, c.name AS category_name FROM menu_items m
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.is_featured = TRUE AND m.is_available = TRUE
       ORDER BY m.display_order ASC LIMIT 8`
    );
    res.json({ success: true, data: { items } });
  } catch (error) {
    next(error);
  }
};

// GET /api/menu/chef-specials
exports.getChefSpecials = async (req, res, next) => {
  try {
    const [items] = await pool.query(
      `SELECT m.*, c.name AS category_name FROM menu_items m
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.is_chef_special = TRUE AND m.is_available = TRUE
       ORDER BY m.display_order ASC LIMIT 6`
    );
    res.json({ success: true, data: { items } });
  } catch (error) {
    next(error);
  }
};

// POST /api/menu (Admin)
exports.create = async (req, res, next) => {
  try {
    const {
      category_id, name, slug, description, short_description, price,
      original_price, ingredients, allergens, calories, prep_time,
      spice_level, is_vegetarian, is_vegan, is_gluten_free,
      is_featured, is_best_seller, is_chef_special, tags, display_order,
    } = req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO menu_items (category_id, name, slug, description, short_description,
       price, original_price, image, ingredients, allergens, calories, prep_time,
       spice_level, is_vegetarian, is_vegan, is_gluten_free, is_featured,
       is_best_seller, is_chef_special, tags, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, slug, description, short_description, price, original_price || null,
       image, ingredients, allergens, calories, prep_time, spice_level || 'none',
       is_vegetarian || false, is_vegan || false, is_gluten_free || false,
       is_featured || false, is_best_seller || false, is_chef_special || false,
       tags, display_order || 0]
    );

    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Menu item created', data: { item: rows[0] } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/menu/:id (Admin)
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    if (req.file) fields.image = `/uploads/${req.file.filename}`;

    const updates = Object.entries(fields)
      .filter(([key]) => !['id', 'created_at', 'updated_at'].includes(key))
      .map(([key]) => `${key} = ?`);

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    await pool.query(
      `UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`,
      [...Object.values(fields).filter((_, i) => !['id', 'created_at', 'updated_at'].includes(Object.keys(fields)[i])), id]
    );

    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Item not found' });

    res.json({ success: true, message: 'Menu item updated', data: { item: rows[0] } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/menu/:id (Admin)
exports.remove = async (req, res, next) => {
  try {
    const [result] = await pool.query('UPDATE menu_items SET is_available = FALSE WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Menu item removed' });
  } catch (error) {
    next(error);
  }
};
