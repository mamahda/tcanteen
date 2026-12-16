# Canteen Backend API

Aplikasi kantin berbasis Laravel, Inertia, dan React dengan autentikasi Laravel Sanctum. <br>
postman documentation: [here](https://documenter.getpostman.com/view/49258155/2sB3QNo89C#7a02e426-84b7-43ea-aefc-b78610a6f459)

## Pembayaran Xendit dan laporan penjualan

Checkout menggunakan Xendit Payment Sessions dalam mode `PAYMENT_LINK` dengan mata uang IDR. Laravel membaca `XENDIT_SECRET_KEY` dari `.env`. Gunakan development key untuk pengujian. [Dokumentasi Payment Sessions](https://docs.xendit.co/apidocs/create-session)

1. Pasang dependensi sesuai lockfile dengan `composer install` dan `npm ci`. Aktifkan ekstensi PHP `fileinfo` serta driver PDO untuk database yang digunakan. Untuk instalasi baru dengan `APP_KEY` kosong, jalankan `php artisan key:generate`.
2. Jalankan `php artisan migrate` dan `npm run build`. Untuk database lokal baru, `php artisan db:seed` mengisi menu kantin dan akun admin bawaan.
3. Atur `APP_URL` ke alamat HTTPS aplikasi agar pelanggan bisa kembali dari Xendit ke riwayat pesanan. Jalankan `php artisan config:clear` setelah mengubah konfigurasi.
4. Pada dashboard Xendit di mode yang sesuai dengan API key, arahkan **Payment Session – Completed** dan **Payment Session – Expired** ke `https://domain-aplikasi/api/payments/xendit/webhook`. Masukkan verification token dari dashboard ke `XENDIT_WEBHOOK_TOKEN` di `.env`. [Pengaturan webhook Xendit](https://docs.xendit.co/docs/payments-integration-setup)
5. Jalankan penjadwal Laravel (`php artisan schedule:work` untuk lokal, atau `php artisan schedule:run` setiap menit di server). Setiap lima menit, aplikasi memeriksa sesi tertunda yang lewat waktu melalui API Xendit. Pemeriksaan satu kali tersedia melalui `php artisan payments:reconcile`.

Pelanggan dapat melanjutkan pembayaran atau memilih **Cek pembayaran** di `/order`, termasuk saat menguji di localhost. Setelah lunas, tombol **Lihat invoice** membuka rincian yang dapat dicetak atau disimpan sebagai PDF melalui browser. Stok dipesan saat checkout dan dikembalikan jika Xendit mengonfirmasi sesi berakhir.

Admin dapat membuka **Penjualan** di `/dashboard/sales`, memilih periode berdasarkan waktu pembayaran WIB, lalu mencetak seluruh transaksi dalam periode tersebut. Omzet adalah jumlah bruto pembayaran Xendit yang telah lunas sebelum biaya gateway. Pesanan lama tanpa bukti pembayaran tetap tersedia di riwayat pesanan. Pengembalian dana berada di luar alur checkout ini.

## 📋 Deskripsi Project

Aplikasi backend untuk sistem kantin yang menyediakan fitur:
- Autentikasi user (Register, Login, Logout)
- Manajemen menu makanan dan minuman
- Keranjang belanja (Cart)
- Pemesanan (Order)
- Role-based access control (Admin & User)

## 🛠️ Tech Stack

- **Laravel**: 13
- **PHP**: ^8.3 (gunakan PHP 8.4 untuk dependensi di lockfile)
- **Database**: SQLite atau MySQL
- **Authentication**: Laravel Sanctum
- **API**: RESTful API

## 📦 Requirements

Pastikan sistem Anda sudah terinstall:

- PHP 8.4 dengan ekstensi sesuai lockfile
- Composer
- MySQL
- Git

## 🚀 Instalasi

### 1. Clone Repository

```bash
git clone https://github.com/mamahda/canteen_backend.git
cd canteen_backend
```

### 2. Install Dependencies

```bash
# Install PHP dependencies
composer install
```

### 3. Setup Environment

```bash
# Copy file environment
cp .env.example .env
```

### 4. Konfigurasi Database

Edit file `.env` dan sesuaikan konfigurasi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=canteen
DB_USERNAME=root
DB_PASSWORD=your_password
```

### 5. Buat Database

Buat database baru di MySQL:

```sql
CREATE DATABASE canteen;
```

### 6. Jalankan Migration & Seeder

```bash
# Jalankan migration untuk membuat tabel
php artisan migrate

# Jalankan seeder untuk data awal
php artisan db:seed
```

Seeder akan membuat:
- 1 akun admin (email: `admin@admin`, password: `admin#123`)
- Data menu makanan (Main Course, Snack, Beverage)

### 7. Setup Storage

```bash
# Buat symbolic link untuk storage
php artisan storage:link
```

### 8. Jalankan Server

```bash
# Development server
php artisan serve
```

Server akan berjalan di `http://localhost:8000`

## 📁 Struktur Database

### Tabel Users
- `id`: Primary Key
- `name`: Nama user
- `email`: Email (unique)
- `password`: Password (hashed)
- `role`: Role user (admin/customer)
- `remember_token`: Token remember me
- `timestamps`: created_at, updated_at

### Tabel Menus
- `id`: Primary Key
- `name`: Nama menu
- `price`: Harga
- `stock`: Stok tersedia
- `image`: Path gambar
- `description`: Deskripsi menu
- `type`: Tipe menu (Main Course, Snack, Beverage)
- `timestamps`: created_at, updated_at

### Tabel Carts
- `id`: Primary Key
- `user_id`: Foreign Key ke users
- `total_price`: Total harga
- `timestamps`: created_at, updated_at

### Tabel Orders
- `id`: Primary Key
- `user_id`: Foreign Key ke users
- `status`: Status order (pending, completed, cancelled)
- `total_price`: Total harga
- `timestamps`: created_at, updated_at

### Tabel menu_cart (Pivot)
- `menu_id`: Foreign Key ke menus
- `cart_id`: Foreign Key ke carts
- `quantity`: Jumlah item
- `subtotal_price`: Subtotal harga
- `unit_price`: Harga per unit

### Tabel menu_order (Pivot)
- `menu_id`: Foreign Key ke menus
- `order_id`: Foreign Key ke orders
- `quantity`: Jumlah item
- `subtotal_price`: Subtotal harga
- `unit_price`: Harga per unit

## 🔐 Authentication

API menggunakan Laravel Sanctum untuk autentikasi. Setelah login, Anda akan menerima token yang harus disertakan di header setiap request:

```
Authorization: Bearer {your_token}
```

## 👥 User Roles

### Admin
- Mengelola menu (Create, Read, Update, Delete)
- Upload gambar menu
- Akses penuh ke semua fitur

### Customer
- Melihat menu
- Mengelola cart pribadi
- Membuat order
