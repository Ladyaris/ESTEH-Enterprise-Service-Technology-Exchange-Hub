-- Buat database restaurant
CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

CREATE TABLE IF NOT EXISTS restaurants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(200) NOT NULL,
  phone VARCHAR(20),
  category VARCHAR(50),
  is_open BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(50),
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);

-- Data dummy restoran
INSERT INTO restaurants (name, address, phone, category) VALUES
('Warung Pak Budi', 'Jl. Sudirman No. 10, Jakarta', '08111111111', 'Indonesian'),
('Pizza Corner', 'Jl. Thamrin No. 25, Jakarta', '08222222222', 'Italian'),
('Sushi Tanaka', 'Jl. Gatot Subroto No. 5, Jakarta', '08333333333', 'Japanese');

-- Data dummy menu
INSERT INTO menus (restaurant_id, name, description, price, category) VALUES
(1, 'Nasi Goreng Spesial', 'Nasi goreng dengan telur dan ayam', 25000, 'Main Course'),
(1, 'Mie Ayam', 'Mie ayam dengan bakso dan pangsit', 20000, 'Main Course'),
(1, 'Es Teh Manis', 'Teh manis dingin segar', 8000, 'Drinks'),
(2, 'Pizza Margherita', 'Pizza klasik dengan tomat dan mozzarella', 85000, 'Main Course'),
(2, 'Pasta Carbonara', 'Pasta creamy dengan bacon', 75000, 'Main Course'),
(3, 'Salmon Sashimi', '5 potong salmon segar', 95000, 'Appetizer'),
(3, 'Ramen Tonkotsu', 'Ramen kuah kaldu babi kental', 80000, 'Main Course');

-- Buat database order
CREATE DATABASE IF NOT EXISTS order_db;
USE order_db;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_address TEXT NOT NULL,
  restaurant_id INT NOT NULL,
  restaurant_name VARCHAR(100),
  total_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('pending','confirmed','preparing','delivered','cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_id INT NOT NULL,
  menu_name VARCHAR(100),
  price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
