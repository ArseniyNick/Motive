-- ============================================
-- ПОЛНОЕ СОЗДАНИЕ БД И ТАБЛИЦ
-- Выполните этот файл целиком в pgAdmin
-- ============================================

-- ШАГ 1: Создать базу данных (выполните в Query Tool для сервера PostgreSQL)
-- Если база уже существует, эта команда выдаст ошибку - это нормально
CREATE DATABASE "HomeMade-website-planform"
  WITH 
  OWNER = postgres
  ENCODING = 'UTF8'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

-- ШАГ 2: Подключитесь к базе "HomeMade-website-planform" 
-- (правой кнопкой на базе → Query Tool)
-- Затем выполните команды ниже:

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

-- Проверка: вывести список таблиц
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
