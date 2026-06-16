-- ============================================
-- Начальные данные для всех таблиц
-- Заполняет: categories, collections, catalog_items, catalog_item_images,
--            stores, reviews, orders, order_items
-- Таблицы users, products, cart_items, wishlist заполняются при работе сайта.
--
-- Сначала выполните схему с 12 таблицами: scripts/full-setup.sql
-- или scripts/init-db.sql + scripts/extended-schema.sql
-- Затем: psql -U postgres -d motiv_jewelry -f scripts/seed-all-tables.sql
-- ============================================

-- Категории
INSERT INTO categories (name, slug, description, sort_order) VALUES
  ('Браслеты', 'braslety', 'Ручная работа: браслеты из бисера и натуральных камней', 1),
  ('Серьги', 'sergi', 'Серьги и пусеты ручной работы', 2),
  ('Колье и кулоны', 'kole-i-kulony', 'Колье, чокеры, кулоны', 3)
ON CONFLICT (slug) DO NOTHING;

-- Коллекции
INSERT INTO collections (name, slug, description) VALUES
  ('Переплетение', 'perepletenie', 'Коллекция с техникой макраме и плетения'),
  ('Натуральные камни', 'naturalnye-kamni', 'Украшения с натуральными камнями')
ON CONFLICT (slug) DO NOTHING;

-- Товары каталога (зависит от категорий и коллекций)
INSERT INTO catalog_items (name, slug, short_description, price, category_id, collection_id, is_featured, is_active, sort_order)
SELECT 'Браслет «Лето»', 'braslet-leto', 'Лёгкий браслет из бисера', 1200.00, (SELECT id FROM categories WHERE slug = 'braslety' LIMIT 1), (SELECT id FROM collections WHERE slug = 'perepletenie' LIMIT 1), true, true, 1
WHERE NOT EXISTS (SELECT 1 FROM catalog_items WHERE slug = 'braslet-leto');
INSERT INTO catalog_items (name, slug, short_description, price, category_id, collection_id, is_featured, is_active, sort_order)
SELECT 'Серьги с жемчугом', 'sergi-s-zhemchugom', 'Серьги ручной работы с жемчугом', 890.00, (SELECT id FROM categories WHERE slug = 'sergi' LIMIT 1), (SELECT id FROM collections WHERE slug = 'naturalnye-kamni' LIMIT 1), true, true, 2
WHERE NOT EXISTS (SELECT 1 FROM catalog_items WHERE slug = 'sergi-s-zhemchugom');
INSERT INTO catalog_items (name, slug, short_description, price, category_id, is_active, sort_order)
SELECT 'Колье «Утро»', 'kole-utro', 'Колье из бисера и камней', 1500.00, (SELECT id FROM categories WHERE slug = 'kole-i-kulony' LIMIT 1), true, 3
WHERE NOT EXISTS (SELECT 1 FROM catalog_items WHERE slug = 'kole-utro');

-- Изображения товаров каталога
INSERT INTO catalog_item_images (catalog_item_id, image_url, alt_text, sort_order, is_primary)
SELECT c.id, '/images/placeholder-product.png', c.name, 0, true
FROM catalog_items c
WHERE NOT EXISTS (SELECT 1 FROM catalog_item_images WHERE catalog_item_id = c.id);

-- Офлайн магазины (только если таблица пуста)
INSERT INTO stores (name, city, address, working_hours, sort_order)
SELECT v.name, v.city, v.address, v.working_hours, v.sort_order
FROM (VALUES
  ('Полка Чудес'::VARCHAR, 'Казань'::VARCHAR, 'ул. Баумана 51, ТЦ ГУМ 2 этаж'::VARCHAR, '10:00 - 20:00'::VARCHAR, 1),
  ('Полка Чудес'::VARCHAR, 'Казань'::VARCHAR, 'ул. Баумана 86, Санта Холл, 2 этаж'::VARCHAR, '10:00 - 20:00'::VARCHAR, 2),
  ('Полка Чудес'::VARCHAR, 'Екатеринбург'::VARCHAR, 'ул. Вайнера 8, ТЦ Красный Леопард'::VARCHAR, '10:00 - 20:00'::VARCHAR, 3)
) AS v(name, city, address, working_hours, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM stores LIMIT 1);

-- Отзывы (привязываем к первому товару каталога)
INSERT INTO reviews (catalog_item_id, author_name, rating, text, is_approved, is_featured)
SELECT (SELECT id FROM catalog_items ORDER BY id LIMIT 1), 'Мария', 5, 'Очень красиво! Качество на высоте, буду заказывать ещё.', true, true
WHERE EXISTS (SELECT 1 FROM catalog_items LIMIT 1) AND NOT EXISTS (SELECT 1 FROM reviews LIMIT 1);
INSERT INTO reviews (catalog_item_id, author_name, rating, text, is_approved, is_featured)
SELECT (SELECT id FROM catalog_items ORDER BY id LIMIT 1), 'Анна', 5, 'Подарила подруге — в восторге. Спасибо мастеру!', true, true
WHERE (SELECT COUNT(*) FROM reviews) = 1;
INSERT INTO reviews (catalog_item_id, author_name, rating, text, is_approved)
SELECT (SELECT id FROM catalog_items ORDER BY id LIMIT 1), 'Елена', 4, 'Покупкой довольна, доставка быстрая.', true
WHERE (SELECT COUNT(*) FROM reviews) = 2;

-- Один демо-заказ (если есть хотя бы один пользователь)
INSERT INTO orders (user_id, order_number, status, total_amount, shipping_cost, customer_name, customer_email, shipping_address)
SELECT (SELECT id FROM users ORDER BY id LIMIT 1), 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-001', 'delivered', 2090.00, 0, 'Тестовый Покупатель', 'test@example.com', 'г. Москва, ул. Примерная 1'
WHERE EXISTS (SELECT 1 FROM users LIMIT 1) AND NOT EXISTS (SELECT 1 FROM orders LIMIT 1);

-- Позиции демо-заказа (привязать к созданному заказу и товарам каталога)
INSERT INTO order_items (order_id, catalog_item_id, title, price, quantity)
SELECT o.id, (SELECT id FROM catalog_items ORDER BY id LIMIT 1), 'Браслет «Лето»', 1200.00, 1
FROM orders o
WHERE EXISTS (SELECT 1 FROM orders LIMIT 1) AND NOT EXISTS (SELECT 1 FROM order_items LIMIT 1)
ORDER BY o.id LIMIT 1;
INSERT INTO order_items (order_id, catalog_item_id, title, price, quantity)
SELECT o.id, (SELECT id FROM catalog_items ORDER BY id OFFSET 1 LIMIT 1), 'Серьги с жемчугом', 890.00, 1
FROM orders o
WHERE (SELECT COUNT(*) FROM order_items) = 1
ORDER BY o.id LIMIT 1;
