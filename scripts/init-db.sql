-- ============================================
-- PostgreSQL: Создание таблиц для motiv_jewelry
-- Выполнить: psql -U postgres -d motiv_jewelry -f scripts/init-db.sql
-- 
-- ВАЖНО: Сначала создайте базу данных:
-- CREATE DATABASE motiv_jewelry;
-- ============================================

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  email      VARCHAR(255) NOT NULL UNIQUE,
  name       VARCHAR(255) NOT NULL,
  nickname   VARCHAR(100) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_nickname ON users(nickname);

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

-- Индексы для оптимизации запросов
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
