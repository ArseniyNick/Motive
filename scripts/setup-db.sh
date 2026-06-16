#!/bin/bash
# Скрипт для автоматической установки PostgreSQL базы данных
# Использование: bash scripts/setup-db.sh

set -e

DB_NAME="motiv_jewelry"
DB_USER="${DB_USER:-postgres}"

echo "🚀 Создание базы данных PostgreSQL для motive-jewelry..."

# Проверка наличия psql
if ! command -v psql &> /dev/null; then
    echo "❌ Ошибка: psql не найден. Установите PostgreSQL."
    exit 1
fi

# Создание базы данных
echo "📦 Создание базы данных '$DB_NAME'..."
psql -U "$DB_USER" -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "   База данных уже существует, пропускаем..."

# Создание таблиц
echo "📋 Создание таблиц..."
psql -U "$DB_USER" -d "$DB_NAME" -f scripts/init-db.sql

echo "✅ Готово! База данных '$DB_NAME' создана и настроена."
echo ""
echo "📝 Не забудьте обновить .env файл:"
echo "   DB_HOST=localhost"
echo "   DB_PORT=5432"
echo "   DB_USER=$DB_USER"
echo "   DB_PASSWORD=ваш_пароль"
echo "   DB_DATABASE=$DB_NAME"
echo "   DB_SSL=false"
