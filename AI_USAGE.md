# AI Usage Documentation — MiniShop Lily's Catering

Dokumen ini menjelaskan penggunaan *AI Coding Assistant* selama proses perancangan, pengembangan, dan pengujian aplikasi **MiniShop — Lily's Catering**.

---

## 1. AI Coding Tools yang Digunakan
* **Google Gemini** — Digunakan untuk merancang arsitektur *decoupled* (Next.js + Laravel REST API), menyusun skema migrasi database, merumuskan *edge-case* validasi transaksi stok, serta menyusun skenario pengujian API.
* **VS Code IntelliSense / Code Autocomplete** — Digunakan untuk mempercepat penulisan komponen UI Tailwind CSS, *type definitions* TypeScript, dan *refactoring* minor saat integrasi frontend-backend.

---

## 2. Contoh Prompt Krusial & Penerapannya

### Contoh Prompt 1: Transaksi Checkout Atomik & Pengurangan Stok (`OrderController@checkout`)
> **Prompt:**  
> *"Buatkan endpoint POST /api/checkout di Laravel REST API untuk sistem katering harian (MiniShop). Pastikan sistem memvalidasi ulang harga dan ketersediaan stok langsung dari database, membungkus proses pembuatan record Order, OrderItem, dan pengurangan stok produk dalam DB::transaction() dengan lockForUpdate() agar aman dari race condition jika dua user checkout bersamaan, serta mengembalikan error 422 jika stok tidak mencukupi."*

* **Hasil & Penyesuaian Manual:**  
  AI menghasilkan kerangka `OrderController::checkout()` menggunakan `DB::transaction()` dan `Product::whereIn('id', $productIds)->lockForUpdate()->get()`. Saya melakukan penyesuaian pada format kode invoice (`INV-LILY-YYYYMMDD-XXXX`) serta menambahkan kolom opsional `notes` untuk mengakomodasi catatan pengiriman/diet khusus pelanggan katering.

---

### Contoh Prompt 2: Logika Kalkulasi Cart, Batas Stok, & LocalStorage Persistence (`app/page.tsx`)
> **Prompt:**  
> *"Buatkan state management keranjang belanja (cart) di Next.js App Router menggunakan TypeScript yang menghitung otomatis subtotal per item (harga x qty) dan total keseluruhan, membatasi tombol tambah (+) agar quantity tidak pernah melebihi stok produk yang tersedia, menyinkronkan ulang quantity jika stok berubah setelah checkout, serta menyimpan state cart ke localStorage agar tidak hilang saat halaman di-refresh."*

* **Hasil & Penyesuaian Manual:**  
  AI menghasilkan logika `addToCart`, `updateCartQty`, dan `useEffect` dengan kunci `localStorage` (`minishop_lily_cart_v1`). Saya menambahkan mekanisme `cartHydrated` untuk mencegah *hydration mismatch* saat rendering awal di Next.js dan menghubungkan notifikasi *badge* kuota porsi harian (*"Tersisa X porsi"*).

---

## 3. Verifikasi & Kontrol Kualitas
Seluruh kode yang dihasilkan oleh AI telah ditinjau ulang, disesuaikan dengan struktur tabel proyek, dan diuji secara mandiri melalui:
1. Pengujian endpoint REST API menggunakan **Postman** (`GET`, `POST`, `PUT`, `DELETE`, serta skenario negatif `422` saat *overstock*).
2. Inspeksi struktur tabel dan integritas relasi data menggunakan **DBeaver** pada database SQLite.
3. Pengujian alur *end-to-end* pada antarmuka **Next.js** di browser.