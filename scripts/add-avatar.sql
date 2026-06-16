-- Аватар пользователя (URL загруженного изображения)
-- Выполнить: psql -U postgres -d motiv_jewelry -f scripts/add-avatar.sql

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(1000);
COMMENT ON COLUMN users.avatar_url IS 'URL аватара (например /uploads/avatars/1-123.jpg)';
