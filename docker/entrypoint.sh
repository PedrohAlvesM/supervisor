#!/bin/sh
set -e

echo "[1/7] Fixing permissions..."
chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache
chmod -R ug+rwx /var/www/html/storage /var/www/html/bootstrap/cache

echo "[2/7] Checking PHP-FPM installation..."
php-fpm -v || { echo "PHP-FPM not found"; exit 1; }

echo "[3/7] Waiting for database to be available..."
if [ -n "$DB_HOST" ]; then
  until nc -z "$DB_HOST" "${DB_PORT:-3306}"; do
      echo "Database not ready at $DB_HOST:${DB_PORT:-3306}, retrying..."
      sleep 3
  done
fi

echo "[4/7] Running database migrations..."
php artisan migrate --force || echo "Migrations failed"

echo "[5/7] Optimizing Laravel..."
php artisan config:clear
php artisan cache:clear
php artisan route:cache || true
php artisan view:cache || true

echo "[6/7] Removing stale PHP-FPM PID..."
rm -f /run/php/php*.pid

echo "[7/7] Starting PHP-FPM as main foreground process..."
exec php-fpm -F -R --fpm-config /usr/local/etc/php-fpm.conf
