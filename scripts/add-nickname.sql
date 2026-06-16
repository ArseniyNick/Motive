-- Добавление поля ник (никнейм) для поиска мастеров
-- Выполнить: psql -U postgres -d "HomeMade-website-platform" -f scripts/add-nickname.sql

ALTER TABLE users ADD COLUMN IF NOT EXISTS nickname VARCHAR(100) UNIQUE;
CREATE INDEX IF NOT EXISTS idx_users_nickname ON users(nickname);

-- Для существующих пользователей можно задать ник вручную или оставить NULL (будет показываться "Мастер #id")
COMMENT ON COLUMN users.nickname IS 'Уникальный ник для поиска мастеров (например @master_jewelry)';
