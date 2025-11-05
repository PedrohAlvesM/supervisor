#FRONTEND BUILD
FROM node:18 AS node_builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .
RUN npm run build

#LARAVEL BACKEND
FROM php:8.2-fpm

# Laravel extensions
RUN apt-get update && apt-get install -y \
    git curl zip unzip libpq-dev libonig-dev libzip-dev netcat-openbsd \
    && docker-php-ext-install pdo pdo_mysql zip \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html

COPY . .

COPY --from=node_builder /app/dist /var/www/html/public/build

#Laravel dependencies
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

#entrypoint for migrations    
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]