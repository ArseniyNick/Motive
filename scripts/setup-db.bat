@echo off
REM Скрипт для автоматической установки PostgreSQL базы данных (Windows)
REM Использование: scripts\setup-db.bat

set DB_NAME=motiv_jewelry
set DB_USER=postgres

echo 🚀 Создание базы данных PostgreSQL для motive-jewelry...

REM Проверка наличия psql
where psql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Ошибка: psql не найден. Установите PostgreSQL и добавьте его в PATH.
    pause
    exit /b 1
)

REM Создание базы данных
echo 📦 Создание базы данных '%DB_NAME%'...
psql -U %DB_USER% -c "CREATE DATABASE %DB_NAME%;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo    База данных создана успешно.
) else (
    echo    База данных уже существует, пропускаем...
)

REM Создание таблиц
echo 📋 Создание таблиц...
psql -U %DB_USER% -d %DB_NAME% -f scripts\init-db.sql

if %ERRORLEVEL% EQU 0 (
    echo ✅ Готово! База данных '%DB_NAME%' создана и настроена.
    echo.
    echo 📝 Не забудьте обновить .env файл:
    echo    DB_HOST=localhost
    echo    DB_PORT=5432
    echo    DB_USER=%DB_USER%
    echo    DB_PASSWORD=ваш_пароль
    echo    DB_DATABASE=%DB_NAME%
    echo    DB_SSL=false
) else (
    echo ❌ Ошибка при создании таблиц. Проверьте подключение к PostgreSQL.
)

pause
