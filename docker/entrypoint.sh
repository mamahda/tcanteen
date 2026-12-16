#!/bin/sh
set -e
cd /var/www/html

[ -f .env ] || cp .env.example .env
grep -q '^APP_KEY=base64' .env || php artisan key:generate --force

until php -r 'new PDO("mysql:host=".getenv("DB_HOST").";port=".getenv("DB_PORT").";dbname=".getenv("DB_DATABASE"), getenv("DB_USERNAME"), getenv("DB_PASSWORD"));' >/dev/null 2>&1; do
  echo "Waiting for database..."; sleep 3
done

php artisan migrate --force
# Seed only on a fresh database (no users yet)
if [ "$(php artisan tinker --execute='echo \App\Models\User::count();' 2>/dev/null | tail -n1)" = "0" ]; then
  php artisan db:seed --force
fi
# Fill in default photos for menus that still have none (idempotent)
php artisan db:seed --class=MenuImageSeeder --force

php artisan storage:link 2>/dev/null || true
php artisan optimize
chown -R www-data:www-data storage bootstrap/cache

# Laravel scheduler (payments:reconcile every 5 minutes) alongside Apache
su -s /bin/sh www-data -c 'php artisan schedule:work' &

exec "$@"
