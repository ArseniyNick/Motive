-- ============================================
-- PostgreSQL: Создание базы данных
-- Для БД: HomeMade-website-planform
-- ============================================

-- Создание базы данных (если не существует)
-- ВАЖНО: Выполните эту команду от имени суперпользователя (postgres)
CREATE DATABASE "HomeMade-website-planform"
  WITH 
  OWNER = postgres
  ENCODING = 'UTF8'
  TABLESPACE = pg_default
  CONNECTION LIMIT = -1;

-- После создания БД подключитесь к ней и выполните:
-- \c "HomeMade-website-planform"
-- Затем выполните scripts/init-db.sql или scripts/full-setup.sql
