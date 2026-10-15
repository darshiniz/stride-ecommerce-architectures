CREATE DATABASE IF NOT EXISTS stride_store
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stride_store;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category ENUM('Running','Lifestyle','Walking','Outdoor') NOT NULL,
  price DECIMAL(10,2) UNSIGNED NOT NULL,
  old_price DECIMAL(10,2) UNSIGNED NULL,
  tag VARCHAR(60) NULL,
  color VARCHAR(100) NOT NULL,
  image TEXT NOT NULL,
  bg CHAR(7) NOT NULL DEFAULT '#e8e9df',
  stock INT UNSIGNED NOT NULL DEFAULT 20,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(32) UNIQUE NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pin VARCHAR(6) NOT NULL,
  country VARCHAR(80) NOT NULL DEFAULT 'India',
  payment_method ENUM('cod') NOT NULL DEFAULT 'cod',
  subtotal DECIMAL(10,2) UNSIGNED NOT NULL,
  shipping DECIMAL(10,2) UNSIGNED NOT NULL,
  total DECIMAL(10,2) UNSIGNED NOT NULL,
  status ENUM('placed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'placed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  unit_price DECIMAL(10,2) UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  line_total DECIMAL(10,2) UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Seed once: existing IDs match the frontend's original six sample products.
INSERT INTO products (id, name, category, price, old_price, tag, color, image, bg, stock) VALUES
(1, 'Cloud Runner', 'Running', 3499, 4299, 'BESTSELLER', 'Sage / White', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85', '#e8e9df', 20),
(2, 'Court Classic', 'Lifestyle', 2799, 3299, 'EVERYDAY ICON', 'White / Sand', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=85', '#eee8de', 20),
(3, 'Velocity Pro', 'Running', 4299, NULL, 'NEW ARRIVAL', 'Black / Volt', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=85', '#e6e6e2', 20),
(4, 'Retro High', 'Lifestyle', 3199, NULL, NULL, 'Rust / Cream', 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=85', '#eee1d5', 20),
(5, 'Everyday Knit', 'Walking', 2499, 2999, 'LIGHTWEIGHT', 'Stone / Grey', 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1000&q=85', '#e8e5df', 20),
(6, 'Trail Form', 'Outdoor', 3899, NULL, NULL, 'Olive / Black', 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1000&q=85', '#e3e5dc', 20)
ON DUPLICATE KEY UPDATE name = VALUES(name);
