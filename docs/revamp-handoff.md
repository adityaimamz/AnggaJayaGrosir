# Revamp anggajaya.com: catatan serah terima

Terakhir diperbarui: 15 Desember 2026.

Storefront dibangun ulang **1:1 dari prototipe HTML final pemilik**, dengan palet pine/honey. Prototipe ini menggantikan halaman Arah A/A2 dari commit `1495b0d`. Riwayat desain Arah A/A2/B ada di commit tersebut dan di canvas artifact lama; keduanya tidak dipakai lagi.

## Status singkat

| Bagian | Status |
|---|---|
| Storefront (9 halaman) | Selesai. Dicek di browser pada 1366, 1120, 760 dan 390 px, tanpa error konsol |
| Admin | Warna, font dan kontrol form diseragamkan dengan tampilan "Konten toko" di desain. Tambahan: field **Teks sorotan** di tab Hero |
| Backend | Query katalog baru, endpoint `/cari`, migrasi teks situs |
| Verifikasi | `npm run build` lulus. `tsc` dan eslint lulus pada file yang diubah. `php artisan test`: 63 lulus, 1 dilewati; 19 gagal, semuanya test Breeze lama |
| Git | **Belum di-commit** (branch `feat/revamp-arah-a`) |

## Sumber desain

- File asli: `Angga-Jaya-Grosir.html` (6.710 baris, gambar base64) beserta screenshot 1366/390. Yang berawalan atau berakhiran `Lama` adalah situs lama.
- `prototype/` di root repo (belum masuk git) berisi versi yang bisa dibaca: `index.html`, `app.js`, `styles.css`, `icons.js`, `assets/`. **Ini acuan markup dan perilaku.**
- Token: pine `#10483c`, ink `#132e27`, text `#53615a`, line `#e3e7e2`, mint `#edf5ef`, honey `#ffbf50`, `--max` 1240px, tinggi header 80/70/64px, Plus Jakarta Sans + Literata, `theme-color` `#10483c`.

## Arsitektur

- **Dua root view.**
  - Storefront: `resources/views/store.blade.php`, entry `resources/js/store.tsx`, halaman `resources/js/Pages/Store/*`.
  - Admin dan login: `app.blade.php` dengan `app.tsx`.
  - `HandleInertiaRequests::rootView()` memilih view menurut path (`admin*`, `dashboard`, `login`, `logout`, `profile*` masuk `app`). `version()` menambahkan nama view, jadi berpindah antara toko dan admin selalu memuat ulang halaman penuh.
  - `StorefrontNotFound::useStorefrontView()` memastikan halaman 404 memakai view toko.
- **CSS.**
  - `resources/css/store.css` adalah `styles.css` prototipe, disalin apa adanya tanpa Tailwind.
  - Selektor `button` di beberapa tempat diubah jadi `:is(a, button)` karena tautan memakai `<a>`.
  - Semua penyesuaian ada di bagian akhir **"Penyesuaian untuk toko Laravel"** (subjudul Katalog, Detail produk, Checkout). Tambahkan penyesuaian baru di sana saja.
- **Aset.** Font, ilustrasi dan logo ada di `resources/store/` dan dimasukkan ke manifest Vite lewat `import.meta.glob` di `store.tsx`. Google Fonts tidak dipakai lagi.
- **Komponen.**
  - Komponen toko ada di `Components/Storefront/`. Bukan `Components/store`, karena di Windows huruf besar-kecil nama folder bertabrakan.
  - Panel keranjang, favorit, cari dan menu memakai satu `<dialog>` lewat `usePanels()`.
  - Ikon lucide disalin dari `icons.js` ke `Icon.tsx`. Lisensinya ada di `resources/store/lucide-LICENSE.txt`.

## Halaman dan route

| URL | Halaman | Catatan |
|---|---|---|
| `/` | `Store/Home` (`LandingController`) | Hero dengan hotspot kategori (hanya bila memakai foto hero bawaan), angka, kategori, merek berjalan, produk terlaris dengan chip kategori dan urutan, cerita toko, Cara Pesan 5 langkah, band kontak |
| `/products` | `Store/Catalog` (`HomeController`) | Filter di server: `search`, `category`/`brand` bisa lebih dari satu (dipisah koma), `sort` = `best`/`low`/`high`. 12 per halaman dengan paginasi bernomor (`?page=N`) plus Sebelumnya/Selanjutnya. Pop-up "Lihat semua" menjadi lembar bawah pada ≤650px |
| `/product/{slug}` | `Store/Product` | Galeri dan penampil zoom, tabel Pesan per ukuran (stepper 0 → minimum), panduan ukuran asli (atau ajakan tanya admin bila kosong), Tambah ke keranjang (membuka panel), Pesan via WhatsApp (ke `/checkout`), Produk lainnya |
| `/checkout` | `Store/Checkout` | Form → `POST /checkout/wa-orders` → nota PNG (canvas) → tombol WhatsApp aktif setelah nota diunduh. Pesanan dipakai ulang bila isi keranjang dan form tidak berubah |
| `/testimoni` | `Store/Testimonials` | Ulasan dan foto pengiriman dari CMS, tab, zoom foto |
| `/tentang-kami` | `Store/About` | Teks dari `site.about`, layanan, cabang, FAQ |
| `/hubungi-kami` | `Store/Contact` | Penyusun pesan WA per topik, cabang (`#cabang`) |
| `/cari` | JSON | Panel cari (maks. 8 hasil, `throttle:60,1`) |
| `/cart`, `/wishlist` | redirect | Ke `/?panel=keranjang` dan `/?panel=favorit`; layout membuka panelnya lalu menghapus parameter dari URL |
| `/kontak` | 301 | Ke `/hubungi-kami` |
| 404 | `Store/NotFound`, `Store/ProductNotFound` | Produk tidak ada atau nonaktif: kotak cari terisi kata dari slug, tanya admin, saran produk |

Dihapus: semua halaman dan komponen Arah A (`Pages/Home`, `Catalog`, `ProductDetail`, `Cart`, `Wishlist`, `About`, `Testimonials`, `Errors/*`, `Components/store/*`, `Navbar`, `Footer`, `PublicLayout`, `InvoiceTemplate`, `ImageLightbox`, `lib/ui.ts`, `utils/productBadges.ts`) serta `AboutPageController`.

## Data asli menggantikan isi contoh prototipe

- Teks "Simulasi saja. Pesanan belum dikirim." dan label contoh lain dari prototipe tidak dibawa.
- Footer tidak memuat "Admin demo" maupun "Tautan contoh".
- Produk, kategori, merek, testimoni, foto pengiriman, logo merek, kontak, jam buka, cabang dan media sosial diambil dari database/CMS.
- Ilustrasi kategori bawaan (sprite `kategori.webp`) dipilih menurut slug. Foto unggahan admin di Kategori Utama menggantikannya.
- Teks default situs diganti dengan teks desain (`config/site.php`). Migrasi `2026_12_15_100000_update_site_copy_for_new_storefront` hanya menimpa nilai di DB yang masih sama dengan teks lama, jadi isian admin tidak tertimpa. Cache settings sekarang `site_settings.v2`.
- Hero punya field baru `accent` (Teks sorotan), mis. "toko & reseller", yang tampil miring berwarna aksen di baris kedua judul.

## Penyimpangan dari prototipe (sengaja)

1. **Nomor telepon** ditampilkan dari `whatsappNumber` dengan format desain (+62 851-3384-2871), supaya teks dan tautan selalu sama. Sebelumnya pemilik memilih memakai `phoneDisplay`, yang masih beda satu digit (lihat pertanyaan terbuka).
2. **Cara Pesan** tetap berupa ilustrasi statis seperti di desain, bukan data langsung.
3. **Paginasi bernomor** di katalog (permintaan pemilik 15 Des): 1–10 … 38 39, halaman aktif pine, tombol Sebelumnya/Selanjutnya. Menggantikan "Muat lebih banyak".
4. **Spanduk** (admin Banners) tidak lagi tampil di storefront karena desain tidak punya slot untuknya. Menu admin-nya masih ada.
5. **Pindah antara toko dan admin** selalu memuat ulang halaman penuh, karena keduanya memakai root view yang berbeda.
6. **Tab testimoni** hanya muncul bila ada ulasan dan foto sekaligus. Sesudah nota diunduh, tombolnya menjadi "Unduh kembali".
7. **Footer hijau** (permintaan pemilik 15 Des): latar ink `#132e27`, teks putih, ikon dan hover honey. Sengaja bukan pine supaya tidak menyatu dengan band kontak di atasnya. Gaya ada di akhir `store.css`.

## Data lokal

- Sejak 15 Desember 2026, database lokal berisi **dump produksi**: 560 produk (460 aktif), 12 kategori, 131 merek. Ke-632 foto produk dan spanduk diunduh dari `anggajaya.com/storage` ke `storage/app/public`. Backup database lokal sebelumnya ada di scratchpad sesi (`backup-angga_jaya-before-prod-import.sql`).
- Dump berisi data asli pelanggan (`whatsapp_orders`) dan akun admin produksi. Jangan dibagikan; login admin lokal memakai kredensial produksi.
- Konten CMS baru masih kosong di produksi: angka hero, logo merek, testimoni, foto pengiriman dan media sosial. Bagian yang kosong otomatis tersembunyi atau tampil sebagai empty state. Isi dari admin setelah deploy.
- **Stok:** di produksi hampir semua varian berstok `0` (stok dicek admin lewat WhatsApp). Halaman produk hanya membatasi ukuran yang "Habis" bila produk benar-benar mengisi stok (ada varian dengan stok di atas 0). Bila tidak, semua ukuran bisa dipesan dan baris "Stok tersedia" disembunyikan.
- Panduan ukuran (cm) sengaja tidak diisi dummy.

## Langkah deploy

0. **Penting, khusus database produksi.** Tabel `migrations` di produksi belum mencatat lima migrasi `2026_04_14_*` (`is_active`, `brands`, `brand_id`, `size_guide`, `banners`), padahal kolom dan tabelnya sudah ada. Akibatnya `migrate` gagal dengan "Duplicate column name 'is_active'". Catat dulu kelimanya sebagai sudah jalan (setelah backup database):
   ```php
   // php artisan tinker
   $b = (int) DB::table('migrations')->max('batch') + 1;
   foreach (['2026_04_14_082657_add_is_active_to_products_table', '2026_04_14_095523_create_brands_table', '2026_04_14_095613_add_brand_id_to_products_table', '2026_04_14_104559_add_size_guide_to_products_table', '2026_04_14_130911_create_banners_table'] as $m) {
       DB::table('migrations')->insert(['migration' => $m, 'batch' => $b]);
   }
   ```
   Langkah ini sudah diuji pada dump produksi 15 Desember 2026: setelah itu semua migrasi baru berjalan tanpa error.
1. `php artisan migrate`, termasuk migrasi teks situs 2026_12_15.
2. `php artisan db:seed --class=HomeCategorySeeder` bila belum.
3. `npm run build`.
4. `php artisan cache:clear`.
5. `php artisan storage:link` bila belum ada.
6. Opsional, hanya untuk pratinjau: `php artisan db:seed --class=DemoContentSeeder`.

## Catatan teknis

- Paket `html-to-image` tidak dipakai lagi dan bisa dihapus dari `package.json`.
- `npm run lint` (eslint --fix seluruh repo) memformat ulang sekitar 35 file lama. Jalankan eslint hanya pada file yang diubah.
- `Admin/Products.tsx` masih punya error prettier lama, dan `Auth/Login.tsx` masih punya variabel `canResetPassword` yang tidak dipakai.
- Test baru: `tests/Feature/Storefront/NewStorefrontTest.php` (10 test). Test memakai `.env.testing` (sqlite `:memory:`).

## Pertanyaan terbuka untuk pemilik

1. Brief pemilik menyebut "data dan logika nyata di bawah ini", tetapi daftarnya **terpotong** (tidak ada isinya). Pemetaan di atas memakai data yang sudah ada di CMS dan database. Kirim daftar tersebut bila ada aturan lain.
2. Nomor WhatsApp: tautan `6285133842871` dan tampilan lama `0851-3384-2671` beda satu digit. Sekarang tampilan mengikuti tautan.
3. Angka hero yang asli, link media sosial, testimoni dan foto packing asli, serta daftar merek (kode dan keterangan) untuk filter Merek.
4. Spanduk: dihapus dari admin, atau diberi tempat di storefront?
5. Commit dan PR: belum dilakukan, menunggu instruksi.
