FROM php:8.3-cli

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    libzip-dev \
    libpng-dev \
    libjpeg62-turbo-dev \
    libwebp-dev \
    libfreetype6-dev \
    libicu-dev \
    libonig-dev \
    libsqlite3-dev \
    default-mysql-client \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" gd pdo_mysql pdo_sqlite mbstring zip exif pcntl bcmath intl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

RUN printf "memory_limit = 512M\nupload_max_filesize = 32M\npost_max_size = 32M\n" > /usr/local/etc/php/conf.d/app.ini

WORKDIR /var/www/html

EXPOSE 8000

CMD ["sh", "-c", "if [ ! -f vendor/autoload.php ]; then composer install --no-interaction; fi && cd /var/www/html/public && PHP_CLI_SERVER_WORKERS=4 php -S 0.0.0.0:8000 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php"]
