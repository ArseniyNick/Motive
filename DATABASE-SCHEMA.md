# 📊 Схема базы данных PostgreSQL

## Обзор

База данных состоит из нескольких групп таблиц:

1. **Базовые таблицы** - пользователи и их товары (уже созданы)
2. **Каталог магазина** - основной каталог товаров
3. **Заказы** - система заказов
4. **Отзывы** - отзывы о товарах
5. **Оффлайн магазины** - адреса магазинов
6. **Избранное и корзина** - пользовательские функции

## Структура таблиц

### 1. Базовые таблицы

#### `users` - Пользователи
- `id` - уникальный идентификатор
- `email` - email (UNIQUE)
- `name` - имя пользователя
- `password_hash` - хеш пароля (bcrypt)
- `created_at` - дата регистрации

#### `products` - Товары пользователей
Товары, которые пользователи выкладывают на продажу в своих профилях.
- `id` - уникальный идентификатор
- `user_id` - владелец товара (FK → users.id)
- `title` - название
- `description` - описание
- `price` - цена
- `image_url` - ссылка на изображение
- `created_at` - дата добавления

---

### 2. Каталог магазина

#### `categories` - Категории товаров
- `id`, `name`, `slug`, `description`, `image_url`, `sort_order`

#### `collections` - Коллекции
Например, "Переплетение", "Классика" и т.д.
- `id`, `name`, `slug`, `description`, `image_url`

#### `catalog_items` - Товары каталога
Основной каталог товаров магазина (не товары пользователей).
- `id` - уникальный идентификатор
- `name` - название товара
- `slug` - URL-слаг (UNIQUE)
- `description` - полное описание
- `short_description` - краткое описание
- `price` - цена
- `compare_price` - старая цена (для скидок)
- `sku` - артикул
- `category_id` - категория (FK → categories.id)
- `collection_id` - коллекция (FK → collections.id)
- `in_stock` - есть ли в наличии
- `stock_quantity` - количество на складе
- `is_featured` - показывать в "Новинках"
- `is_active` - активен ли товар
- `sort_order` - порядок сортировки
- `created_at`, `updated_at`

#### `catalog_item_images` - Изображения товаров
- `id`, `catalog_item_id` (FK), `image_url`, `alt_text`, `sort_order`, `is_primary`

---

### 3. Заказы

#### `orders` - Заказы
- `id` - уникальный идентификатор
- `user_id` - пользователь (FK → users.id, может быть NULL для гостей)
- `order_number` - номер заказа (UNIQUE)
- `status` - статус: 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
- `total_amount` - общая сумма
- `shipping_cost` - стоимость доставки
- `customer_name` - имя покупателя
- `customer_email` - email покупателя
- `customer_phone` - телефон
- `shipping_address` - адрес доставки
- `notes` - заметки к заказу
- `created_at`, `updated_at`

#### `order_items` - Позиции в заказе
- `id`
- `order_id` - заказ (FK → orders.id)
- `catalog_item_id` - товар из каталога (FK → catalog_items.id)
- `product_id` - товар от пользователя (FK → products.id)
- `title` - название товара (на случай удаления оригинала)
- `price` - цена на момент заказа
- `quantity` - количество
- `image_url` - изображение
- `created_at`

---

### 4. Отзывы

#### `reviews` - Отзывы о товарах
- `id`
- `catalog_item_id` - товар (FK → catalog_items.id)
- `user_id` - автор (FK → users.id, может быть NULL)
- `author_name` - имя автора
- `author_email` - email автора
- `rating` - оценка (1-5)
- `text` - текст отзыва
- `is_approved` - одобрен ли модератором
- `is_featured` - показывать в слайдере на главной
- `created_at`

---

### 5. Оффлайн магазины

#### `stores` - Оффлайн магазины
- `id`
- `name` - название магазина
- `city` - город
- `address` - адрес
- `description` - описание
- `phone` - телефон
- `email` - email
- `working_hours` - часы работы
- `latitude`, `longitude` - координаты для карты
- `is_active` - активен ли магазин
- `sort_order` - порядок сортировки
- `created_at`

---

### 6. Избранное и корзина

#### `wishlist` - Избранное
- `id`
- `user_id` - пользователь (FK → users.id)
- `catalog_item_id` - товар из каталога (FK → catalog_items.id)
- `product_id` - товар от пользователя (FK → products.id)
- `created_at`
- UNIQUE(user_id, catalog_item_id, product_id)

#### `cart_items` - Корзина
- `id`
- `user_id` - пользователь (FK → users.id, может быть NULL)
- `session_id` - ID сессии для неавторизованных
- `catalog_item_id` - товар из каталога (FK → catalog_items.id)
- `product_id` - товар от пользователя (FK → products.id)
- `quantity` - количество
- `created_at`, `updated_at`

---

## Связи между таблицами

```
users
  ├── products (user_id)
  ├── orders (user_id)
  ├── reviews (user_id)
  ├── wishlist (user_id)
  └── cart_items (user_id)

categories
  └── catalog_items (category_id)

collections
  └── catalog_items (collection_id)

catalog_items
  ├── catalog_item_images (catalog_item_id)
  ├── reviews (catalog_item_id)
  ├── order_items (catalog_item_id)
  ├── wishlist (catalog_item_id)
  └── cart_items (catalog_item_id)

orders
  └── order_items (order_id)

products
  ├── order_items (product_id)
  ├── wishlist (product_id)
  └── cart_items (product_id)
```

## Установка

### Минимальная установка (только базовые таблицы):
```bash
psql -U postgres -d motiv_jewelry -f scripts/init-db.sql
```

### Полная установка (все таблицы):
```bash
psql -U postgres -d motiv_jewelry -f scripts/full-setup.sql
```

### Дополнительные таблицы (если база уже создана):
```bash
psql -U postgres -d motiv_jewelry -f scripts/extended-schema.sql
```
