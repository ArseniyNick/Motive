# 🚀 Быстрый запуск проекта

## Шаг 1: Создать базу данных

### Вариант A: Автоматически (Windows)
```cmd
scripts\setup-custom-db.bat
```

### Вариант B: Вручную через psql
```bash
# 1. Создать базу данных
psql -U postgres -c "CREATE DATABASE \"HomeMade-website-planform\";"

# 2. Создать базовые таблицы (users, products)
psql -U postgres -d "HomeMade-website-planform" -f scripts/init-db.sql

# 3. (Опционально) Добавить все таблицы для магазина
psql -U postgres -d "HomeMade-website-planform" -f scripts/extended-schema.sql
```

### Вариант C: Через pgAdmin
1. Откройте pgAdmin
2. Правой кнопкой на "Databases" → Create → Database
   - Name: `HomeMade-website-planform`
3. Откройте Query Tool для этой базы
4. Выполните содержимое `scripts/init-db.sql`

## Шаг 2: Установить зависимости (если ещё не установлены)

```bash
npm install
```

## Шаг 3: Проверить .env файл

Убедитесь, что `.env` содержит:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=12345
DB_DATABASE=HomeMade-website-planform
DB_SSL=false

NEXTAUTH_SECRET=your-secret-key-change-this-in-production-min-32-chars
NEXTAUTH_URL=http://localhost:3000
```

## Шаг 4: Запустить проект

```bash
npm run dev
```

Проект запустится на `http://localhost:3000`

## Проверка работы

1. Откройте браузер: `http://localhost:3000`
2. Зарегистрируйтесь: `/register`
3. Войдите: `/login`
4. Профиль: `/profile` - добавьте товары
5. Поиск пользователей: `/search` - найдите других пользователей

## Устранение проблем

### Ошибка подключения к БД
- Проверьте, что PostgreSQL запущен
- Проверьте пароль в `.env` (DB_PASSWORD)
- Убедитесь, что база данных создана

### Ошибка "relation does not exist"
- Выполните: `psql -U postgres -d "HomeMade-website-planform" -f scripts/init-db.sql`

### Ошибка "password authentication failed"
- Проверьте пароль PostgreSQL в `.env`
- Или измените пароль: `psql -U postgres -c "ALTER USER postgres PASSWORD 'новый_пароль';"`
