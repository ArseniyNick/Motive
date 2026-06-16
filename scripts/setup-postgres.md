# Установка PostgreSQL для проекта motive-jewelry

## Вариант 1: Через psql (командная строка)

### 1. Установите PostgreSQL (если ещё не установлен)
- Windows: https://www.postgresql.org/download/windows/
- macOS: `brew install postgresql@14` или скачайте с официального сайта
- Linux: `sudo apt-get install postgresql` (Ubuntu/Debian) или `sudo yum install postgresql` (CentOS/RHEL)

### 2. Запустите PostgreSQL сервис
```bash
# Windows (через Services или командная строка)
net start postgresql-x64-14

# macOS/Linux
sudo service postgresql start
# или
sudo systemctl start postgresql
```

### 3. Создайте базу данных и таблицы

**Вариант A: Выполнить весь скрипт целиком**
```bash
# Подключитесь к PostgreSQL как суперпользователь
psql -U postgres

# В psql выполните:
\i scripts/create-database.sql

# Или создайте базу отдельно, затем подключитесь к ней:
CREATE DATABASE motiv_jewelry;
\c motiv_jewelry
\i scripts/create-database.sql
```

**Вариант B: Пошагово**
```bash
# 1. Создать базу данных
psql -U postgres -c "CREATE DATABASE motiv_jewelry;"

# 2. Подключиться к базе и выполнить скрипт создания таблиц
psql -U postgres -d motiv_jewelry -f scripts/create-database.sql
```

### 4. Проверьте создание таблиц
```bash
psql -U postgres -d motiv_jewelry -c "\dt"
```

Должны увидеть:
- users
- products

## Вариант 2: Через pgAdmin (графический интерфейс)

1. Откройте pgAdmin
2. Подключитесь к серверу PostgreSQL
3. Правой кнопкой на "Databases" → Create → Database
   - Name: `motiv_jewelry`
   - Owner: `postgres`
4. Правой кнопкой на созданную базу → Query Tool
5. Откройте файл `scripts/create-database.sql` и выполните команды (начиная с CREATE TABLE)

## Настройка .env

После создания БД обновите файл `.env`:

```env
# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=ваш_пароль_postgres
DB_DATABASE=motiv_jewelry
DB_SSL=false

# NextAuth
NEXTAUTH_SECRET=ваш_секретный_ключ_здесь
NEXTAUTH_URL=http://localhost:3000
```

## Проверка подключения

После настройки запустите проект:
```bash
npm install
npm run dev
```

Если всё настроено правильно, приложение подключится к PostgreSQL без ошибок.

## Устранение проблем

**Ошибка: "password authentication failed"**
- Проверьте пароль в `.env`
- Или измените пароль: `psql -U postgres -c "ALTER USER postgres PASSWORD 'новый_пароль';"`

**Ошибка: "database does not exist"**
- Убедитесь, что база `motiv_jewelry` создана
- Проверьте имя в `.env` (DB_DATABASE)

**Ошибка: "relation does not exist"**
- Выполните скрипт создания таблиц: `psql -U postgres -d motiv_jewelry -f scripts/create-database.sql`
