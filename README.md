# MiniShop — Cellin's Catering (Product Catalog & Cart)

Aplikasi web pemesanan katering harian berbasis katalog produk, keranjang belanja (*cart*), transaksi *checkout* atomik dengan pengurangan kuota stok otomatis, serta *dashboard* admin untuk pengelolaan menu dan pemantauan pesanan.

---

## 1. Overview Singkat Aplikasi
**MiniShop Cellin's Catering** mengadaptasi konsep toko mini untuk operasional katering harian (*Daily Kitchen Quota*). Pelanggan dapat mencari menu, memfilter kategori, melihat detail hidangan, mengelola keranjang belanja yang tersimpan otomatis di `localStorage`, serta melakukan *checkout* dengan catatan pengiriman/diet khusus[cite: 1]. Sisi Admin menyediakan manajemen menu (CRUD) dan rincian pesanan masuk secara *real-time*[cite: 1].

---

## 2. Tech Stack & Alasan Pemilihan
* **Frontend:** **Next.js (App Router) + TypeScript + Tailwind CSS** — Memberikan rendering cepat, *type-safety* untuk struktur data produk/keranjang/order, serta komponen UI responsif untuk perangkat mobile maupun desktop[cite: 1].
* **Backend:** **Laravel REST API** — Menyediakan validasi input terstruktur, Eloquent ORM, dan dukungan transaksi database (`DB::transaction` + `lockForUpdate`) untuk menjaga integritas stok saat *checkout*[cite: 1].
* **Database:** **SQLite** — Memudahkan *reviewer* menjalankan proyek secara lokal tanpa konfigurasi server database eksternal, lengkap dengan *migration* dan *seeder*[cite: 1].

---

## 3. Cara Menjalankan Project Lokal

### Prasyarat
* PHP >= 8.2 & Composer
* Node.js >= 18 & npm

### A. Menjalankan Backend (Laravel API)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve