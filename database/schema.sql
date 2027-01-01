-- FreshCuts (Licious-inspired Meat & Seafood E-Commerce) MySQL 8 Schema
CREATE DATABASE IF NOT EXISTS freshcuts_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE freshcuts_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
    preferred_pincode VARCHAR(10) DEFAULT '560001',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    label VARCHAR(30) NOT NULL DEFAULT 'HOME',
    recipient_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address_line1 VARCHAR(200) NOT NULL,
    address_line2 VARCHAR(200),
    landmark VARCHAR(120),
    city VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    is_default BIT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_addr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL UNIQUE,
    tagline VARCHAR(160),
    description VARCHAR(500),
    image_url VARCHAR(500),
    icon_name VARCHAR(60),
    badge_text VARCHAR(50),
    subcategories_csv VARCHAR(500),
    display_order INT NOT NULL DEFAULT 0,
    active BIT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    slug VARCHAR(160) NOT NULL UNIQUE,
    subtitle VARCHAR(220),
    category_id BIGINT NOT NULL,
    subcategory VARCHAR(80) NOT NULL,
    description TEXT,
    cut_description VARCHAR(300),
    sourcing_info VARCHAR(300),
    storage_instructions VARCHAR(300),
    cooking_tips VARCHAR(300),
    ingredients VARCHAR(500),
    gross_weight_grams INT NOT NULL,
    net_weight_grams INT NOT NULL,
    weight_label VARCHAR(40) NOT NULL,
    pieces_count VARCHAR(50) NOT NULL,
    serves_count VARCHAR(40) NOT NULL,
    bone_type VARCHAR(20) NOT NULL,
    cut_type VARCHAR(60) NOT NULL,
    spice_level VARCHAR(20) NOT NULL DEFAULT 'NONE',
    prep_time_minutes INT NOT NULL DEFAULT 0,
    mrp DECIMAL(10,2) NOT NULL,
    selling_price DECIMAL(10,2) NOT NULL,
    discount_percent INT NOT NULL DEFAULT 0,
    delivery_eta_minutes INT NOT NULL DEFAULT 30,
    express_delivery BIT(1) NOT NULL DEFAULT 1,
    delivery_slot_label VARCHAR(80) NOT NULL DEFAULT 'Today in 30 mins',
    is_best_seller BIT(1) NOT NULL DEFAULT 0,
    is_trending BIT(1) NOT NULL DEFAULT 0,
    is_new_arrival BIT(1) NOT NULL DEFAULT 0,
    is_halal_certified BIT(1) NOT NULL DEFAULT 1,
    is_cold_chain_verified BIT(1) NOT NULL DEFAULT 1,
    rating DECIMAL(3,2) NOT NULL DEFAULT 4.70,
    review_count INT NOT NULL DEFAULT 0,
    stock_quantity INT NOT NULL DEFAULT 100,
    active BIT(1) NOT NULL DEFAULT 1,
    calories_per100g INT,
    protein_grams DECIMAL(5,1),
    fat_grams DECIMAL(5,1),
    carbs_grams DECIMAL(5,1),
    image_url VARCHAR(500) NOT NULL,
    gallery_images_json TEXT,
    collection_tags VARCHAR(300),
    fssai_license VARCHAR(40),
    marketed_by VARCHAR(260),
    what_you_get_points VARCHAR(600),
    what_is_excluded VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_prod_category FOREIGN KEY (category_id) REFERENCES categories(id),
    INDEX idx_product_slug (slug),
    INDEX idx_product_category (category_id),
    INDEX idx_product_subcategory (subcategory)
);

CREATE TABLE IF NOT EXISTS product_reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    user_id BIGINT,
    author_name VARCHAR(80) NOT NULL,
    rating INT NOT NULL,
    title VARCHAR(140) NOT NULL,
    comment VARCHAR(1000) NOT NULL,
    verified_purchase BIT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rev_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT fk_rev_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS serviceable_zones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pincode VARCHAR(10) NOT NULL UNIQUE,
    city VARCHAR(80) NOT NULL,
    area_name VARCHAR(120) NOT NULL,
    express_eta_minutes INT NOT NULL DEFAULT 30,
    express_available BIT(1) NOT NULL DEFAULT 1,
    min_free_delivery_amount DECIMAL(10,2) NOT NULL DEFAULT 499.00,
    delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 39.00,
    active BIT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(250),
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    max_discount_amount DECIMAL(10,2) NOT NULL DEFAULT 500.00,
    active BIT(1) NOT NULL DEFAULT 1,
    valid_until DATE
);

CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_cart_user_product (user_id, product_id),
    CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(30) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    payment_status VARCHAR(20) NOT NULL,
    delivery_slot VARCHAR(80) NOT NULL,
    delivery_eta_label VARCHAR(80),
    shipping_name VARCHAR(100) NOT NULL,
    shipping_phone VARCHAR(20) NOT NULL,
    shipping_address VARCHAR(350) NOT NULL,
    shipping_city VARCHAR(80) NOT NULL,
    shipping_pincode VARCHAR(10) NOT NULL,
    coupon_code VARCHAR(30),
    subtotal_mrp DECIMAL(10,2) NOT NULL,
    item_savings DECIMAL(10,2) NOT NULL,
    coupon_discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    packaging_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    notes VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(160) NOT NULL,
    product_image_url VARCHAR(500),
    weight_label VARCHAR(40) NOT NULL,
    pieces_count VARCHAR(50) NOT NULL,
    unit_mrp DECIMAL(10,2) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    line_total DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
