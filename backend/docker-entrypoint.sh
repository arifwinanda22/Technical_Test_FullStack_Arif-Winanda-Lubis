#!/usr/bin/env bash
set -e

if [ "$DB_CONNECTION" = "sqlite" ]; then
    mkdir -p database
    touch database/database.sqlite
fi

php artisan config:clear
php artisan migrate --force --seed

php artisan serve --host=0.0.0.0 --port=${PORT:-8000}