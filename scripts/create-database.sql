-- ============================================
-- PostgreSQL: Создание базы данных и схемы
-- для проекта motive-jewelry-website
-- ============================================

-- ШАГ 1: Создать базу данных (выполнить от имени суперпользователя postgres)
-- Если база уже существует, эта команда выдаст ошибку - это нормально
CREATE DATABASE motiv_jewelry
  WITH 
  OWNER = postgres
  ENCODING = 'UTF8'
  LC_COLLATE = 'Russian_Russia.1251'
  LC_CTYPE = 'Russian_Russia.1251'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

-- ШАГ 2: Подключиться к базе motiv_jewelry и выполнить следующие команды:

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  email      VARCHAR(255) NOT NULL UNIQUE,
  name       VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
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

-- Индексы для оптимизации запросов
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_users_name ON users(name);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Комментарии к таблицам
COMMENT ON TABLE users IS 'Пользователи системы';
COMMENT ON TABLE products IS 'Товары, которые пользователи выкладывают на продажу в своих профилях';

-- Комментарии к полям
COMMENT ON COLUMN users.password_hash IS 'Хеш пароля (bcrypt)';
COMMENT ON COLUMN products.user_id IS 'ID пользователя-владельца товара';
COMMENT ON COLUMN products.price IS 'Цена товара в рублях';
