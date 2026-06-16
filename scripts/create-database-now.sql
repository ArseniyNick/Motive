-- ============================================
-- Создание базы данных HomeMade-website-planform
-- Скопируйте и выполните в pgAdmin или psql
-- ============================================

-- 1. Создать базу данных
CREATE DATABASE "HomeMade-website-planform"
  WITH 
  OWNER = postgres
  ENCODING = 'UTF8'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

-- 2. После создания БД подключитесь к ней и выполните:
-- \c "HomeMade-website-planform"
-- Затем выполните команды из scripts/init-db.sql
