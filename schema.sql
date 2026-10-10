-- ReWear Marketplace - MySQL Database Schema

CREATE DATABASE IF NOT EXISTS rewear_db;
USE rewear_db;

-- Users table for login/signup
CREATE TABLE users (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  username     VARCHAR(50)  NOT NULL UNIQUE,
  email        VARCHAR(100) NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,         -- store bcrypt hashes, never plain text
  full_name    VARCHAR(100),
  avatar_url   VARCHAR(255),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listings table for clothes
CREATE TABLE listings (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  title        VARCHAR(120) NOT NULL,
  description  TEXT,
  price        DECIMAL(10,2) NOT NULL,
  category     ENUM('tops','bottoms','dresses','jackets','shoes','accessories','other') DEFAULT 'other',
  condition    ENUM('new','like_new','good','fair') DEFAULT 'good',
  size         VARCHAR(20),
  image_url    VARCHAR(255),
  is_sold      TINYINT(1) DEFAULT 0,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Orders table
CREATE TABLE orders (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  listing_id   INT NOT NULL,
  buyer_id     INT NOT NULL,
  seller_id    INT NOT NULL,
  amount       DECIMAL(10,2) NOT NULL,
  ordered_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listing_id)  REFERENCES listings(id),
  FOREIGN KEY (buyer_id)    REFERENCES users(id),
  FOREIGN KEY (seller_id)   REFERENCES users(id)
);

-- Sample data
INSERT INTO users (username, email, password, full_name) VALUES
  ('priya_m',   'priya@example.com',  '$2b$12$placeholder_hash_1', 'Priya Mehta'),
  ('arjun_k',   'arjun@example.com',  '$2b$12$placeholder_hash_2', 'Arjun Kumar'),
  ('sneha_r',   'sneha@example.com',  '$2b$12$placeholder_hash_3', 'Sneha Rao');

INSERT INTO listings (user_id, title, description, price, category, condition, size, image_url) VALUES
  (1, 'Floral Summer Dress',  'Barely worn, light cotton',       349.00, 'dresses',  'like_new', 'M',  NULL),
  (2, 'Denim Jacket',         'Classic blue, great condition',   599.00, 'jackets',  'good',     'L',  NULL),
  (3, 'White Linen Shirt',    'Perfect for summer outings',      199.00, 'tops',     'new',      'S',  NULL),
  (1, 'High-waist Trousers',  'Office-ready, minimal wear',      450.00, 'bottoms',  'like_new', 'M',  NULL);
