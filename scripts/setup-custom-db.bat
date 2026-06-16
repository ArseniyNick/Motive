@echo off
REM Скрипт для создания БД HomeMade-website-planform (Windows)
REM Использование: scripts\setup-custom-db.bat

set DB_NAME=HomeMade-website-planform
set DB_USER=postgres

echo 🚀 Создание базы данных PostgreSQL: %DB_NAME%...

REM Проверка наличия psql
where psql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Ошибка: psql не найден. Установите PostgreSQL и добавьте его в PATH.
    pause
    exit /b 1
)

REM Создание базы данных
echo 📦 Создание базы данных '%DB_NAME%'...
psql -U %DB_USER% -c "CREATE DATABASE \"%DB_NAME%\";" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo    ✅ База данных создана успешно.
) else (
    echo    ⚠️  База данных уже существует, пропускаем...
)

REM Создание базовых таблиц
echo 📋 Создание базовых таблиц (users, products)...
psql -U %DB_USER% -d "%DB_NAME%" -f scripts\init-db.sql

if %ERRORLEVEL% EQU 0 (
    echo ✅ Готово! База данных '%DB_NAME%' создана и настроена.
    echo.
    echo 💡 Для добавления всех таблиц (каталог, заказы, отзывы и т.д.) выполните:
    echo    psql -U %DB_USER% -d "%DB_NAME%" -f scripts\extended-schema.sql
) else (
    echo ❌ Ошибка при создании таблиц. Проверьте подключение к PostgreSQL.
)

pause
