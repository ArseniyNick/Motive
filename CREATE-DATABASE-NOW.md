# 🚨 СРОЧНО: Создать базу данных

База данных `HomeMade-website-planform` не существует. Нужно её создать.

## Способ 1: Через pgAdmin (рекомендуется)

1. Откройте **pgAdmin**
2. Подключитесь к серверу PostgreSQL
3. Правой кнопкой на **"Databases"** → **Create** → **Database**
4. В поле **Name** введите: `HomeMade-website-planform`
5. Нажмите **Save**
6. Правой кнопкой на созданную базу → **Query Tool**
7. Откройте файл `scripts/init-db.sql` и выполните его (F5)

## Способ 2: Через командную строку (если psql в PATH)

```bash
# Найти где установлен PostgreSQL (обычно):
# C:\Program Files\PostgreSQL\14\bin\psql.exe
# или
# C:\Program Files\PostgreSQL\15\bin\psql.exe

# Создать БД:
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -c "CREATE DATABASE \"HomeMade-website-planform\";"

# Создать таблицы:
"C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -d "HomeMade-website-planform" -f scripts\init-db.sql
```

## Способ 3: Через SQL файл в pgAdmin

1. Откройте pgAdmin
2. Подключитесь к серверу
3. Правой кнопкой на **"Databases"** → **Query Tool**
4. Скопируйте и выполните:
   ```sql
   CREATE DATABASE "HomeMade-website-planform";
   ```
5. Подключитесь к созданной БД (правой кнопкой → Query Tool)
6. Откройте `scripts/init-db.sql` и выполните

## После создания БД

Перезапустите dev-сервер (Ctrl+C и снова `npm run dev`), и всё должно заработать!
