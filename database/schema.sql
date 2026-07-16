-- AI Auto Order Generator — MySQL Reference Schema
-- Use this if migrating from SQLite to MySQL.
-- In database.py: swap DATABASE_URL to: mysql+pymysql://user:password@localhost/ai_auto_order

CREATE DATABASE IF NOT EXISTS ai_auto_order CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ai_auto_order;

CREATE TABLE suppliers (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL,
    phone      VARCHAR(50),
    address    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    product_code  VARCHAR(50) UNIQUE NOT NULL,
    name          VARCHAR(255) NOT NULL,
    category      VARCHAR(100) NOT NULL,
    stock         INT NOT NULL DEFAULT 0,
    reorder_level INT NOT NULL DEFAULT 10,
    unit_price    FLOAT NOT NULL DEFAULT 0.0,
    supplier_id   INT,
    updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE sales_records (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    product_id    INT NOT NULL,
    quantity_sold INT NOT NULL,
    sale_date     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE purchase_orders (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    po_number        VARCHAR(50) UNIQUE NOT NULL,
    supplier_id      INT NOT NULL,
    status           VARCHAR(50) NOT NULL DEFAULT 'Generated',
    total_amount     FLOAT NOT NULL DEFAULT 0.0,
    is_ai_generated  BOOLEAN DEFAULT FALSE,
    notes            TEXT,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

CREATE TABLE po_items (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    po_id      INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL,
    unit_price FLOAT NOT NULL,
    FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);
