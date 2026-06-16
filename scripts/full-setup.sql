-- ============================================
-- PostgreSQL: ПОЛНАЯ УСТАНОВКА БАЗЫ ДАННЫХ
-- Выполните этот файл целиком в psql или pgAdmin
-- ============================================

-- Создание базы данных (если не существует)
-- ВАЖНО: Выполните эту команду от имени суперпользователя (postgres)
-- Если база уже существует, команда выдаст ошибку - это нормально, просто пропустите её
CREATE DATABASE motiv_jewelry
  WITH 
  OWNER = postgres
  ENCODING = 'UTF8'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

-- Подключение к базе (в psql выполните: \c motiv_jewelry)
-- В pgAdmin просто выберите базу motiv_jewelry в дереве

-- ============================================
-- БАЗОВЫЕ ТАБЛИЦЫ (пользователи и их товары)
-- ============================================

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  name          VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Таблица товаров пользователей (что выкладывают в профиле на продажу)
CREATE TABLE IF NOT EXISTS products (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(500) NOT NULL,
  description TEXT,
  price       DECIMAL(12, 2),
  image_url   VARCHAR(1000),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- КАТАЛОГ ТОВАРОВ (основной каталог магазина)
-- ============================================

-- Категории товаров
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL UNIQUE,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image_url   VARCHAR(1000),
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Коллекции (например, "Переплетение")
CREATE TABLE IF NOT EXISTS collections (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL UNIQUE,
  slug        VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image_url   VARCHAR(1000),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Товары основного каталога магазина
CREATE TABLE IF NOT EXISTS catalog_items (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(500) NOT NULL,
  slug              VARCHAR(500) NOT NULL UNIQUE,
  description       TEXT,
  short_description VARCHAR(500),
  price             DECIMAL(12, 2) NOT NULL,
  compare_price     DECIMAL(12, 2),
  sku               VARCHAR(100),
  category_id       INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  collection_id     INTEGER REFERENCES collections(id) ON DELETE SET NULL,
  in_stock           BOOLEAN DEFAULT true,
  stock_quantity     INTEGER DEFAULT 0,
  is_featured        BOOLEAN DEFAULT false,
  is_active          BOOLEAN DEFAULT true,
  sort_order         INTEGER DEFAULT 0,
  created_at         TIMESTAMPTZ DEFAULT NOW(),
  updated_at         TIMESTAMPTZ DEFAULT NOW()
);

-- Изображения товаров каталога
CREATE TABLE IF NOT EXISTS catalog_item_images (
  id              SERIAL PRIMARY KEY,
  catalog_item_id INTEGER NOT NULL REFERENCES catalog_items(id) ON DELETE CASCADE,
  image_url       VARCHAR(1000) NOT NULL,
  alt_text        VARCHAR(500),
  sort_order      INTEGER DEFAULT 0,
  is_primary      BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ЗАКАЗЫ
-- ============================================

-- Заказы
CREATE TABLE IF NOT EXISTS orders (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
  order_number    VARCHAR(50) NOT NULL UNIQUE,
  status          VARCHAR(50) NOT NULL DEFAULT 'pending',
  total_amount    DECIMAL(12, 2) NOT NULL,
  shipping_cost   DECIMAL(12, 2) DEFAULT 0,
  customer_name   VARCHAR(255) NOT NULL,
  customer_email  VARCHAR(255) NOT NULL,
  customer_phone  VARCHAR(50),
  shipping_address TEXT NOT NULL,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Позиции в заказе
CREATE TABLE IF NOT EXISTS order_items (
  id              SERIAL PRIMARY KEY,
  order_id        INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  catalog_item_id INTEGER REFERENCES catalog_items(id) ON DELETE SET NULL,
  product_id      INTEGER REFERENCES products(id) ON DELETE SET NULL,
  title           VARCHAR(500) NOT NULL,
  price           DECIMAL(12, 2) NOT NULL,
  quantity        INTEGER NOT NULL DEFAULT 1,
  image_url       VARCHAR(1000),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ОТЗЫВЫ
-- ============================================

-- Отзывы о товарах каталога
CREATE TABLE IF NOT EXISTS reviews (
  id              SERIAL PRIMARY KEY,
  catalog_item_id INTEGER REFERENCES catalog_items(id) ON DELETE CASCADE,
  user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name     VARCHAR(255) NOT NULL,
  author_email    VARCHAR(255),
  rating          INTEGER CHECK (rating >= 1 AND rating <= 5),
  text            TEXT NOT NULL,
  is_approved     BOOLEAN DEFAULT false,
  is_featured     BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ОФФЛАЙН МАГАЗИНЫ
-- ============================================

-- Оффлайн магазины
CREATE TABLE IF NOT EXISTS stores (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  address         VARCHAR(500) NOT NULL,
  description     TEXT,
  phone           VARCHAR(50),
  email           VARCHAR(255),
  working_hours   VARCHAR(255),
  latitude        DECIMAL(10, 8),
  longitude       DECIMAL(11, 8),
  is_active       BOOLEAN DEFAULT true,
  sort_order      INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ИЗБРАННОЕ (Wishlist)
-- ============================================

-- Избранные товары пользователей
CREATE TABLE IF NOT EXISTS wishlist (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  catalog_item_id INTEGER REFERENCES catalog_items(id) ON DELETE CASCADE,
  product_id      INTEGER REFERENCES products(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, catalog_item_id, product_id)
);

-- ============================================
-- КОРЗИНА
-- ============================================

-- Корзина покупок
CREATE TABLE IF NOT EXISTS cart_items (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_id      VARCHAR(255),
  catalog_item_id INTEGER REFERENCES catalog_items(id) ON DELETE CASCADE,
  product_id      INTEGER REFERENCES products(id) ON DELETE CASCADE,
  quantity        INTEGER NOT NULL DEFAULT 1,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ИНДЕКСЫ
-- ============================================

-- Базовые индексы
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Индексы для каталога
CREATE INDEX IF NOT EXISTS idx_catalog_items_category ON catalog_items(category_id);
CREATE INDEX IF NOT EXISTS idx_catalog_items_collection ON catalog_items(collection_id);
CREATE INDEX IF NOT EXISTS idx_catalog_items_featured ON catalog_items(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_catalog_items_active ON catalog_items(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_catalog_item_images_item ON catalog_item_images(catalog_item_id);

-- Индексы для заказов
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_catalog ON order_items(catalog_item_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);

-- Индексы для отзывов
CREATE INDEX IF NOT EXISTS idx_reviews_catalog_item ON reviews(catalog_item_id);
CREATE INDEX IF NOT EXISTS idx_reviews_approved ON reviews(is_approved) WHERE is_approved = true;
CREATE INDEX IF NOT EXISTS idx_reviews_featured ON reviews(is_featured) WHERE is_featured = true;

-- Индексы для избранного и корзины
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_session ON cart_items(session_id);

-- ============================================
-- ПРОВЕРКА
-- ============================================

-- Вывести список таблиц
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
