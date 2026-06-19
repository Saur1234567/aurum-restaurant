-- ============================================
-- AURUM RESTAURANT - Complete Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS aurum_restaurant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aurum_restaurant;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'admin', 'super_admin') DEFAULT 'customer',
  avatar VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  reset_token VARCHAR(255),
  reset_token_expires DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  image VARCHAR(255),
  icon VARCHAR(50),
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_slug (slug),
  INDEX idx_active (is_active)
);

-- ============================================
-- MENU ITEMS TABLE
-- ============================================
CREATE TABLE menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  short_description VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  image VARCHAR(255),
  images JSON,
  ingredients TEXT,
  allergens VARCHAR(255),
  calories INT,
  prep_time INT COMMENT 'in minutes',
  spice_level ENUM('none','mild','medium','hot','extra_hot') DEFAULT 'none',
  is_vegetarian BOOLEAN DEFAULT FALSE,
  is_vegan BOOLEAN DEFAULT FALSE,
  is_gluten_free BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  is_best_seller BOOLEAN DEFAULT FALSE,
  is_chef_special BOOLEAN DEFAULT FALSE,
  is_available BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  tags VARCHAR(255),
  rating_avg DECIMAL(3,2) DEFAULT 0,
  rating_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  INDEX idx_category (category_id),
  INDEX idx_featured (is_featured),
  INDEX idx_available (is_available),
  INDEX idx_slug (slug)
);

-- ============================================
-- RESERVATIONS TABLE
-- ============================================
CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  reservation_number VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  guests INT NOT NULL,
  table_number INT,
  occasion VARCHAR(100),
  special_requests TEXT,
  status ENUM('pending','confirmed','seated','completed','cancelled','no_show') DEFAULT 'pending',
  notes TEXT COMMENT 'Admin notes',
  reminder_sent BOOLEAN DEFAULT FALSE,
  confirmed_at DATETIME,
  cancelled_at DATETIME,
  cancellation_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_date (date),
  INDEX idx_status (status),
  INDEX idx_user (user_id),
  INDEX idx_reservation_number (reservation_number)
);

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  order_number VARCHAR(20) NOT NULL UNIQUE,
  type ENUM('dine_in','takeaway','delivery') DEFAULT 'dine_in',
  status ENUM('pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled') DEFAULT 'pending',
  subtotal DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  coupon_code VARCHAR(50),
  payment_status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
  payment_method ENUM('cash','card','upi','online') DEFAULT 'cash',
  delivery_address TEXT,
  delivery_lat DECIMAL(10,8),
  delivery_lng DECIMAL(11,8),
  table_number INT,
  special_instructions TEXT,
  estimated_time INT COMMENT 'minutes',
  notes TEXT,
  cancelled_at DATETIME,
  cancellation_reason TEXT,
  delivered_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_order_number (order_number),
  INDEX idx_created (created_at)
);

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  subtotal DECIMAL(10,2) NOT NULL,
  customizations JSON,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT,
  INDEX idx_order (order_id),
  INDEX idx_menu_item (menu_item_id)
);

-- ============================================
-- REVIEWS TABLE
-- ============================================
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  menu_item_id INT,
  order_id INT,
  name VARCHAR(100),
  email VARCHAR(150),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(200),
  comment TEXT NOT NULL,
  food_rating INT CHECK (food_rating BETWEEN 1 AND 5),
  service_rating INT CHECK (service_rating BETWEEN 1 AND 5),
  ambience_rating INT CHECK (ambience_rating BETWEEN 1 AND 5),
  is_verified BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  admin_reply TEXT,
  admin_replied_at DATETIME,
  helpful_count INT DEFAULT 0,
  images JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_approved (is_approved),
  INDEX idx_rating (rating)
);

-- ============================================
-- PAYMENTS TABLE
-- ============================================
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  reservation_id INT,
  user_id INT,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  payment_method ENUM('cash','card','upi','net_banking','wallet','online') NOT NULL,
  payment_gateway VARCHAR(50),
  gateway_transaction_id VARCHAR(255),
  gateway_order_id VARCHAR(255),
  gateway_payment_id VARCHAR(255),
  status ENUM('pending','processing','success','failed','refunded','partially_refunded') DEFAULT 'pending',
  gateway_response JSON,
  refund_amount DECIMAL(10,2) DEFAULT 0,
  refund_reason TEXT,
  refunded_at DATETIME,
  paid_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_order (order_id),
  INDEX idx_status (status),
  INDEX idx_transaction (gateway_transaction_id)
);

-- ============================================
-- CONTACTS TABLE
-- ============================================
CREATE TABLE contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(20),
  subject VARCHAR(200),
  message TEXT NOT NULL,
  status ENUM('new','read','replied','closed') DEFAULT 'new',
  admin_reply TEXT,
  replied_at DATETIME,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_email (email)
);

-- ============================================
-- GALLERY TABLE
-- ============================================
CREATE TABLE gallery (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150),
  description TEXT,
  image VARCHAR(255) NOT NULL,
  category ENUM('food','ambience','events','chef','awards') DEFAULT 'food',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- COUPONS TABLE
-- ============================================
CREATE TABLE coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255),
  discount_type ENUM('percentage','fixed') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_discount DECIMAL(10,2),
  usage_limit INT,
  usage_count INT DEFAULT 0,
  user_limit INT DEFAULT 1 COMMENT 'per user',
  is_active BOOLEAN DEFAULT TRUE,
  valid_from DATETIME,
  valid_until DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_active (is_active)
);

-- ============================================
-- TABLES TABLE (Restaurant tables)
-- ============================================
CREATE TABLE restaurant_tables (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(10) NOT NULL UNIQUE,
  capacity INT NOT NULL,
  location ENUM('indoor','outdoor','terrace','private','bar') DEFAULT 'indoor',
  status ENUM('available','occupied','reserved','maintenance') DEFAULT 'available',
  qr_code VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SITE SETTINGS TABLE
-- ============================================
CREATE TABLE site_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT,
  setting_type ENUM('text','json','boolean','number','image') DEFAULT 'text',
  group_name VARCHAR(50),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_key (setting_key),
  INDEX idx_group (group_name)
);

-- ============================================
-- SEED DATA
-- ============================================

-- Default admin
INSERT INTO users (name, email, password, role, is_active, email_verified) VALUES
('Aurum Admin', 'admin@aurum.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMqJqhPXjPm8X/YkbV8CJkZ0Hy', 'super_admin', TRUE, TRUE);
-- Password: Admin@123456

-- Categories
INSERT INTO categories (name, slug, description, icon, display_order, is_active) VALUES
('Starters', 'starters', 'Elegant beginnings to your culinary journey', 'utensils', 1, TRUE),
('Soups & Salads', 'soups-salads', 'Fresh and vibrant flavors', 'leaf', 2, TRUE),
('Main Course', 'main-course', 'Exquisite centerpiece dishes', 'chef-hat', 3, TRUE),
('Seafood', 'seafood', 'Ocean-fresh delicacies', 'fish', 4, TRUE),
('Grills & BBQ', 'grills-bbq', 'Premium grilled perfection', 'flame', 5, TRUE),
('Pasta & Risotto', 'pasta-risotto', 'Italian inspired classics', 'circle', 6, TRUE),
('Desserts', 'desserts', 'Sweet symphony finales', 'cake', 7, TRUE),
('Beverages', 'beverages', 'Crafted drinks & cocktails', 'glass', 8, TRUE);

-- Menu Items
INSERT INTO menu_items (category_id, name, slug, description, short_description, price, original_price, is_featured, is_best_seller, is_chef_special, spice_level, is_available, rating_avg, rating_count) VALUES
(3, 'Grilled Salmon', 'grilled-salmon', 'Pan-seared Atlantic salmon fillet served with lemon butter sauce, seasonal vegetables and aromatic herbs. A masterpiece of flavors that dance on your palate.', 'Served with lemon butter sauce, seasonal vegetables & herbs.', 1250.00, 1450.00, TRUE, TRUE, FALSE, 'none', TRUE, 4.8, 124),
(6, 'Truffle Pasta', 'truffle-pasta', 'Handcrafted fresh pasta tossed in luxurious black truffle sauce with wild mushrooms, parmesan and fresh herbs. An Italian masterpiece reimagined.', 'Creamy truffle sauce with wild mushrooms & parmesan.', 995.00, NULL, TRUE, FALSE, TRUE, 'none', TRUE, 4.7, 89),
(5, 'Ribeye Steak', 'ribeye-steak', 'Premium 300g USDA Prime ribeye, grilled to perfection on open flame. Served with mashed potato, roasted vegetables and signature peppercorn sauce.', 'Juicy grilled ribeye with mashed potato & peppercorn sauce.', 1450.00, NULL, TRUE, FALSE, TRUE, 'none', TRUE, 4.9, 156),
(7, 'Chocolate Lava Cake', 'chocolate-lava-cake', 'Warm, indulgent chocolate cake with molten center, served with premium vanilla ice cream and gold leaf garnish. A divine ending to your meal.', 'Warm chocolate cake with vanilla ice cream.', 650.00, NULL, TRUE, FALSE, FALSE, 'none', TRUE, 4.6, 201),
(4, 'Lobster Thermidor', 'lobster-thermidor', 'Whole Maine lobster prepared à la Thermidor with cognac flambé, cream sauce, gruyère gratin. The crown jewel of our seafood selection.', 'Classic French preparation with cognac cream sauce.', 2850.00, NULL, FALSE, FALSE, TRUE, 'none', TRUE, 4.9, 67),
(1, 'Burrata Caprese', 'burrata-caprese', 'Creamy fresh burrata on heirloom tomatoes, aged balsamic reduction, fresh basil oil and sea salt. Simple elegance at its finest.', 'Fresh burrata with heirloom tomatoes & balsamic.', 750.00, NULL, FALSE, TRUE, FALSE, 'none', TRUE, 4.5, 98),
(1, 'Foie Gras Torchon', 'foie-gras-torchon', 'Silky duck foie gras torchon, brioche toast, fig jam, Sauternes jelly and micro greens. A luxurious French classic.', 'Duck foie gras with brioche & fig jam.', 1650.00, NULL, FALSE, FALSE, TRUE, 'none', TRUE, 4.7, 44),
(8, 'Vintage Sangria', 'vintage-sangria', 'House red wine with seasonal fruits, brandy, citrus juice and aromatic spices. Served in a traditional clay pitcher.', 'Red wine sangria with seasonal fruits & spices.', 450.00, NULL, FALSE, FALSE, FALSE, 'none', TRUE, 4.4, 78);

-- Restaurant Tables
INSERT INTO restaurant_tables (table_number, capacity, location, status, is_active) VALUES
('T01', 2, 'indoor', 'available', TRUE),
('T02', 2, 'indoor', 'available', TRUE),
('T03', 4, 'indoor', 'available', TRUE),
('T04', 4, 'indoor', 'available', TRUE),
('T05', 6, 'indoor', 'available', TRUE),
('T06', 8, 'private', 'available', TRUE),
('T07', 2, 'outdoor', 'available', TRUE),
('T08', 4, 'outdoor', 'available', TRUE),
('T09', 4, 'terrace', 'available', TRUE),
('T10', 10, 'private', 'available', TRUE);

-- Site Settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, group_name) VALUES
('restaurant_name', 'Aurum Restaurant', 'text', 'general'),
('restaurant_tagline', 'Where Taste Meets Elegance', 'text', 'general'),
('restaurant_email', 'info@aurum.com', 'text', 'contact'),
('restaurant_phone', '+91 98765 43210', 'text', 'contact'),
('restaurant_address', '123 Gourmet Street, Foodie City', 'text', 'contact'),
('opening_hours', '{"mon_sun": "11:00 AM - 11:00 PM"}', 'json', 'hours'),
('currency', 'INR', 'text', 'general'),
('currency_symbol', '₹', 'text', 'general'),
('tax_rate', '5', 'number', 'finance'),
('delivery_fee', '50', 'number', 'finance'),
('min_order_amount', '500', 'number', 'finance'),
('free_delivery_above', '1500', 'number', 'finance'),
('social_instagram', 'https://instagram.com/aurumrestaurant', 'text', 'social'),
('social_facebook', 'https://facebook.com/aurumrestaurant', 'text', 'social'),
('social_whatsapp', '+919876543210', 'text', 'social'),
('hero_title_line1', 'Exquisite', 'text', 'homepage'),
('hero_title_line2', 'Flavors', 'text', 'homepage'),
('hero_subtitle', 'A culinary journey of taste, passion & elegance. Experience the art of fine dining like never before.', 'text', 'homepage');

-- Sample Reviews
INSERT INTO reviews (name, email, rating, title, comment, food_rating, service_rating, ambience_rating, is_approved, is_featured) VALUES
('Priya Sharma', 'priya@example.com', 5, 'Absolutely Magnificent', 'The Ribeye Steak was cooked to absolute perfection. The ambiance was breathtaking and service impeccable. Aurum truly lives up to its name of gold.', 5, 5, 5, TRUE, TRUE),
('Rahul Mehta', 'rahul@example.com', 5, 'World Class Dining', 'Truffle Pasta was unlike anything I have had before. The sommelier''s wine pairing suggestions were spot on. Will definitely return for special occasions.', 5, 4, 5, TRUE, TRUE),
('Ananya Kapoor', 'ananya@example.com', 4, 'Exceptional Experience', 'The Lobster Thermidor was absolutely divine. Presentation was like art. Minor wait time but the food more than made up for it. Highly recommend!', 5, 4, 4, TRUE, TRUE);
