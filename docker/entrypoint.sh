#!/bin/sh

(
    echo "Waiting MySQL..."
    until php -r "try { new PDO('mysql:host='${DB_HOST}';dbname='${DB_DATABASE}'', '${DB_USERNAME}', '${DB_PASSWORD}'); echo 'OK'; } catch (Exception \$e) { exit(1); }"; do
        sleep 2
    done
    echo "MySQL online"
    echo "Running migrations"
    php artisan migrate --force
) &

exec php-fpm
