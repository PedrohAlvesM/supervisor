#!/bin/bash

#run after docker compose up -d --build

echo "--- 1/6: waiting MySQL"

until docker exec supervisor-db mysqladmin ping -h"127.0.0.1" -proot --silent; do
    echo "Waiting connection"
    sleep 2
done
echo "--- MySQL ready ---"

echo "--- 2/6: installing Composer dependencies... ---"
docker exec -it supervisor-web composer install

echo "--- 3/6: installing npm dependencies... ---"
docker exec -it supervisor-web npm install

echo "--- 4/6 setting up Laravel ---"
docker exec -it supervisor-web php artisan key:generate --force
docker exec -it supervisor-web php artisan config:clear
docker exec -it supervisor-web php artisan config:cache

echo "--- 5/6: Caching configs ---"
docker exec -it supervisor-web php artisan config:cache

echo "--- 6/6: run migrations ---"
docker exec -it supervisor-web php artisan migrate

echo "--- application running at http://localhost:8080 ---"