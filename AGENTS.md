# AGENTS.md — Angga Jaya Grosir

Panduan lengkap bagi AI coding agent dan developer untuk memahami arsitektur, konvensi, alur bisnis, standar kode, keamanan, serta jebakan umum (*known caveats*) pada repository **Angga Jaya Grosir**.

---

## 1. Gambaran Umum Proyek

**Angga Jaya Grosir** adalah aplikasi web katalog grosir & pemesanan berbasis WhatsApp (B2B/B2C) yang dilengkapi panel admin CMS.

- **Sisi Publik (Storefront)**: Katalog produk grosir dengan filter kategori, merek (*brand*), pencarian, urutan (*Terbaru* / *Best Seller*), slider banner, halaman detail produk multi-varian lengkap dengan *size guide*, *wishlist* & keranjang belanja berbasis `localStorage`, serta alur checkout 3 langkah yang menghasilkan nota gambar (PNG) dan mengarahkan pesanan ke WhatsApp.
- **Sisi Admin (CMS)**: Dashboard ringkasan stok & komposisi kategori, manajemen produk (multi-varian, hingga 5 foto WebP, panduan ukuran, status aktif), manajemen kategori, manajemen merek (via JSON API), manajemen banner homepage, serta riwayat & hapus massal pesanan WhatsApp.
- **Bahasa UI**: Seluruh teks antarmuka pengguna, pesan validasi kustom, toast notifikasi, dan label admin menggunakan **Bahasa Indonesia**.

---

## 2. Tech Stack & Versi Utama

### Backend
- **PHP**: `^8.2` (ekstensi `gd` direkomendasikan untuk optimasi gambar WebP)
- **Framework**: Laravel `^11.0`
- **SPA Bridge**: Inertia.js (`inertiajs/inertia-laravel ^2.0`) + Tightenco Ziggy (`^2.0`)
- **Auth**: Laravel Sanctum `^4.0` + Laravel Breeze `^2.4` (hanya `login` & `logout` yang aktif)
- **Media**: Intervention Image `^3.11` (driver GD)
- **Code Quality & Testing**: Laravel Pint `^1.13`, PHPUnit `^10.5`

### Frontend
- **UI**: React `^18.2`, TypeScript `^5.0` (`strict: true`), `@inertiajs/react ^2.0`
- **Styling**: storefront memakai CSS prototipe apa adanya (`resources/css/store.css`, tanpa Tailwind); admin & login memakai Tailwind CSS `^4.2` (`@tailwindcss/vite`, `@theme` di `resources/css/app.css`)
- **Build Tool**: Vite `^6.4` + `laravel-vite-plugin ^1.0`
- **Komponen & Animasi**: `lucide-react`, `@headlessui/react`, `@radix-ui/react-alert-dialog`, `motion` / `framer-motion ^12.38`, `sonner` (toast)
- **Export Nota**: digambar di `<canvas>` oleh `Pages/Store/Checkout.tsx` (paket `html-to-image` kini tidak dipakai)
- **Linting & Formatting**: ESLint `^8.57` + Prettier `^3.3` (`prettier-plugin-organize-imports`, `prettier-plugin-tailwindcss`)

### Database & Infrastruktur Lokal
- **Docker**: `docker-compose.yml` menyediakan **MySQL 8.0** (host port `3307`, DB `angga_jaya`, user `angga_jaya`, password `secret`) dan **phpMyAdmin** (port `8181`).
- `.env.example` default menggunakan `sqlite`.

---

## 3. Struktur Direktori

```text
app/
├── Data/                          # Readonly DTO untuk props Inertia (PaginatedData, AdminDashboardData, AdminDashboardStatsData)
├── Http/
│   ├── Controllers/
│   │   ├── HomeController.php               # Storefront katalog (/, /products)
│   │   ├── ProductController.php            # Detail produk (/product/{slug})
│   │   ├── WhatsappCheckoutController.php   # Simpan pesanan WA & hitung harga server-side
│   │   ├── Auth/                            # Controller auth Breeze (hanya login/logout dipakai di route)
│   │   └── Admin/
│   │       ├── DashboardController.php
│   │       ├── ProductManagementController.php
│   │       ├── CategoryManagementController.php
│   │       ├── BrandManagementController.php     # Mengembalikan JsonResponse (bukan Inertia)
│   │       ├── BannerManagementController.php
│   │       └── WhatsappOrderManagementController.php
│   ├── Middleware/
│   │   ├── HandleInertiaRequests.php        # Shared props: auth.user, flash.success, flash.error
│   │   └── SecurityHeaders.php              # Header keamanan HTTP, CSP, HSTS
│   ├── Requests/
│   │   ├── StoreWhatsappOrderRequest.php    # Validasi checkout + cek min_order_qty per item
│   │   └── Admin/                           # Store/Update Product & Category FormRequests
│   └── Resources/                           # Transformasi Eloquent -> camelCase props (Product*, Category, AdminWhatsappOrder)
├── Models/                        # Product, Category, Brand, Banner, WhatsappOrder, User
└── Support/
    └── ImageOptimizer.php         # Resize & konversi upload ke WebP (max 1600px, quality 78)

config/
├── media.php                      # Disk & parameter optimasi gambar (MEDIA_DISK, max_width, webp_quality)
└── security.php                   # Konfigurasi CSP & HSTS untuk SecurityHeaders middleware

database/
├── migrations/                    # Skema users, categories, products (berevolusi ke multi-variant), brands, banners, whatsapp_orders
├── factories/                     # UserFactory, CategoryFactory, ProductFactory
└── seeders/                       # DatabaseSeeder (admin@anggajaya.com / password), CategorySeeder, ProductSeeder

resources/
├── css/app.css                    # Tailwind v4 @theme untuk admin & login (palet pine)
├── css/store.css                  # CSS prototipe storefront (verbatim) + bagian "Penyesuaian untuk toko Laravel"
├── store/                         # Font (Jakarta, Literata), ilustrasi .webp & logo aj.png untuk storefront
├── views/app.blade.php            # Root view admin/login
├── views/store.blade.php          # Root view storefront
└── js/
    ├── app.tsx                    # Entry admin (glob Pages/** kecuali Pages/Store/**) + AppToaster (Sonner)
    ├── store.tsx                  # Entry storefront (hanya Pages/Store/**)
    ├── Layouts/                   # StoreLayout (header, info bar, footer, panel), AdminLayout, GuestLayout
    ├── Pages/
    │   ├── Store/                 # Home, Catalog, Product, Checkout, Testimonials, About, Contact, NotFound, ProductNotFound
    │   ├── Auth/                  # Halaman Login (Register/Reset ada tapi route-nya dinonaktifkan)
    │   └── Admin/                 # Dashboard, Products, Categories, Banners, WaOrders, SiteSettings, HomeCategories, BrandLogos, Testimonials, ShipmentProofs
    ├── Components/
    │   ├── Storefront/            # Icon, ProductCard, Photo, PanelDialog (keranjang/favorit/cari/menu), PhotoViewer, Sections, SiteParts
    │   ├── admin/                 # AdminSidebar, CmsFormControls
    │   └── ui/                    # alert-dialog, confirm-dialog, sonner
    ├── lib/                       # shop.ts (URL katalog, ilustrasi kategori), product.ts, storage.ts, whatsapp.ts, format.ts
    ├── types/
    │   ├── domain.ts              # Kontrak TypeScript utama (sinkron dengan Laravel Resources)
    │   └── index.d.ts             # PageProps & User
    └── utils/
        └── notify.ts              # Wrapper toast Sonner (Bahasa Indonesia)

routes/
├── web.php                        # Route publik & admin (/admin/*)
└── auth.php                       # Hanya GET/POST login & POST logout
```

---

## 4. Model Domain & Skema Database

### `products` (`App\Models\Product`)
- Relasi: `belongsTo(Category::class)`, `belongsTo(Brand::class)` (nullable).
- Multi-varian (hasil migrasi `refactor_products_to_multi_variants`):
  - `variant_types` (`json`, maksimal 2 tipe, mis. `["Ukuran", "Warna"]`).
  - `variants` (`json`, minimal 1 item): array objek `{ "options": { "Ukuran": "L", ... }, "price": 50000, "stock": 100 }`.
  - `min_price` (`decimal(12,2)`): otomatis dihitung dari `min(variants.*.price)` saat `store`/`update`.
  - Accessor terkomputasi: `max_price`, `total_stock`, `sizes`.
- Media: `image` (path utama) dan `images` (`json`, maks 5 path, disimpan sebagai `products/<hex>.webp`).
- Detail grosir & tampilan: `description`, `features` (`json`), `feature_descriptions` (`json`), `size_guide` (`json`: `{ columns: string[], rows: { label: string, values: string[] }[] }`), `min_order` (label satuan, mis. `"pack"` / `"lusin"`), `min_order_qty` (`int`, min 1), `badge` (string dipisah `|` atau `,`), `is_new`, `is_best_seller`, `is_active`.

### `categories` (`App\Models\Category`)
- Kolom: `name`, `slug` (unik), plus kolom legacy `icon`, `color`, `text_color`.
- Tidak dapat dihapus dari admin jika masih memiliki relasi `products`.

### `brands` (`App\Models\Brand`)
- Kolom: `kode` (unik, maks 50 karakter), `keterangan` (maks 255 karakter).
- Saat dihapus di `BrandManagementController::destroy`, seluruh `products.brand_id` terkait di-set ke `null` di dalam `DB::transaction` sebelum record dihapus.

### `banners` (`App\Models\Banner`)
- Kolom: `image_path`, `sort_order` (unik saat update, min 1), `is_active`.
- Appended attribute: `image_url` (menggunakan `Storage::disk(config('media.disk', 'public'))->url($this->image_path)`).

### `whatsapp_orders` (`App\Models\WhatsappOrder`)
- Kolom: `customer_name`, `address`, `expedition`, `total_amount` (`decimal(12,2)`), `items` (`json`), `status` (default `'baru'`, indexed).
- Format kode pesanan (diformat di controller & resource, bukan kolom DB): `WA-` + 6 digit zero-padded ID (mis. `WA-000042`).

### `users` (`App\Models\User`)
- Kolom `role` berupa `enum('admin')` default `'admin'`. Aplikasi ini **hanya memiliki akun admin** (tidak ada akun pelanggan publik).

---

## 5. Routing & Kontrak Data

### Route Publik (`routes/web.php`)
| Method | URI | Controller / Page | Catatan |
|---|---|---|---|
| `GET` | `/` | `LandingController` → `Store/Home` | Hero, kategori, merek, produk terlaris per kategori, Cara Pesan. |
| `GET` | `/products` | `HomeController@index` → `Store/Catalog` | `search`, `category` & `brand` (bisa banyak, dipisah koma), `sort` (`best` \| `low` \| `high`), 12/halaman. Hanya `is_active = true`. |
| `GET` | `/product/{slug}` | `ProductController@show` → `Store/Product` | Tidak aktif/tidak ada → `Store/ProductNotFound` (404). |
| `GET` | `/cari` | `ProductSearchController` | JSON `{ data: ProductSummary[] }` (maks. 8) untuk panel cari; `throttle:60,1`. |
| `GET` | `/checkout`, `/tentang-kami`, `/hubungi-kami`, `/testimoni` | `Store/Checkout`, `Store/About`, `Store/Contact`, `TestimonialPageController` | Keranjang & favorit berupa panel (bukan halaman). |
| `GET` | `/cart`, `/wishlist`, `/kontak` | redirect | `/?panel=keranjang`, `/?panel=favorit`, `/hubungi-kami` (301). |
| `POST` | `/checkout/wa-orders` | `WhatsappCheckoutController@store` | Middleware `throttle:10,1`, return JSON `201` `{ data: { id, orderCode, totalAmount } }`. |

### Route Auth (`routes/auth.php`)
- Hanya `GET /login`, `POST /login` (`guest`), dan `POST /logout` (`auth`).
- Registrasi publik, reset password, dan verifikasi email **sengaja dinonaktifkan**. Jangan aktifkan kembali tanpa persetujuan eksplisit.

### Route Admin (`routes/web.php`, middleware `auth`, prefix `/admin`)
- `GET /dashboard`, `GET /admin`, `GET /admin/dashboard` → `DashboardController@index` (`Admin/Dashboard`). Low stock threshold = `total_stock < 120`.
- `GET/POST/PUT/DELETE /admin/products` → `ProductManagementController` (`Admin/Products`, paginasi 10, mempertahankan query filter `_filter_category_id`, `_filter_search`, `_filter_page` saat redirect).
- `GET/POST/PUT/DELETE /admin/categories` → `CategoryManagementController` (`Admin/Categories`).
- `GET/POST/PUT/DELETE /admin/brands` → `BrandManagementController` (**mengembalikan `JsonResponse`**, dikonsumsi via `axios` di halaman `Admin/Products`, bukan halaman Inertia terpisah).
- `GET/POST/PUT/DELETE /admin/banners` → `BannerManagementController` (`Admin/Banners`).
- `GET /admin/wa-orders` & `DELETE /admin/wa-orders` (`bulkDestroy`: `ids[]` atau `delete_all: true`) → `WhatsappOrderManagementController` (`Admin/WaOrders`, paginasi 12).

### Kontrak Penamaan Props (Backend ↔ Frontend)
- Database & input request Laravel menggunakan **`snake_case`** (`min_order_qty`, `variant_types`, `is_best_seller`, `image_files`, `retained_image_paths`).
- Laravel `JsonResource` (`ProductSummaryResource`, `ProductDetailResource`, `AdminProductResource`, `AdminWhatsappOrderResource`) dan `PaginatedData` mengubah output ke **`camelCase`** (`minOrderQty`, `variantTypes`, `isBestSeller`, `currentPage`, `lastPage`).
- **Aturan Wajib**: Setiap perubahan field pada `app/Http/Resources/*` atau `app/Data/*` **harus** disinkronkan dengan interface di `resources/js/types/domain.ts`.
- Pengecualian: Model `Banner` dikirim langsung ke Inertia tanpa `JsonResource`, sehingga propertinya tetap `snake_case` (`image_url`, `sort_order`, `is_active`).

---

## 6. Alur Bisnis Penting

### A. Keranjang & Wishlist (`localStorage`)
- Key `localStorage`: `cart_items` (`CartItem[]`) dan `wishlist_items` (`WishlistItem[]`).
- Setelah mutasi, komponen wajib memancarkan custom event agar header toko dan panel sinkron (pakai helper di `lib/product.ts` / `lib/storage.ts`):
  - `globalThis.dispatchEvent(new Event('cart:updated'))`
  - `globalThis.dispatchEvent(new Event('wishlist:updated'))`
- Panel keranjang (`Components/Storefront/PanelDialog.tsx`) memaksa `quantity >= minQuantity` (minimal 1).

### B. Alur Checkout WhatsApp (3 Langkah)
1. **Validasi & Penyimpanan Server-Side**: `Pages/Store/Checkout.tsx` mengirim `POST /checkout/wa-orders` dengan `{ name, address, expedition, items }`.
   - `StoreWhatsappOrderRequest` memvalidasi `items.*.quantity >= product.min_order_qty`.
   - `WhatsappCheckoutController` **tidak mempercayai `item.price` dari client**: harga satuan dicocokkan ulang dari `Product::variants` berdasarkan label varian (`size`), dengan fallback ke `product.min_price`.
2. **Nota PNG**: digambar di `<canvas>` lalu diunduh sebagai `invoice-WA-xxxxxx.png`. Pesanan yang sama dipakai ulang bila keranjang & form tidak berubah (mencegah pesanan ganda).
3. **Redirect WhatsApp**: tombol WA baru aktif setelah nota diunduh; nomor dari CMS `site.contact.whatsappNumber` (fallback `VITE_WHATSAPP_NUMBER`). Klik mengosongkan keranjang.

### C. Optimasi & Penyimpanan Gambar
- `App\Support\ImageOptimizer::storeOptimized()` mengonversi gambar ke format `.webp` (jika ekstensi PHP `gd` aktif), mengecilkan lebar maksimal ke `config('media.images.max_width', 1600)` dengan kualitas `config('media.images.webp_quality', 78)`, dan menyimpan di disk `config('media.disk', 'public')`.
- Produk mendukung maksimal **5 gambar** (`jpg, jpeg, png, webp`, maks 5MB/file). Saat update produk via Inertia dengan upload file, gunakan `POST` dengan `_method: 'PUT'` dan kirim `retained_image_paths` (harus lolos regex `/^products\/.+$/`).

### D. Badge Produk
- Storefront hanya menampilkan satu tag per kartu: `TERLARIS` atau `BARU` (dari `highlightBadge` / `isBestSeller`), sesuai prototipe.

---

## 7. Konvensi Frontend & Design System

- **Token desain** (prototipe): pine `#10483c`, ink `#132e27`, text `#53615a`, line `#e3e7e2`, mint `#edf5ef`, honey `#ffbf50`; lebar maks 1240px; font Plus Jakarta Sans + Literata (aksen miring), di-host sendiri dari `resources/store/fonts`.
- **Storefront**: jangan menambah Tailwind; pakai kelas/markup prototipe (`prototype/index.html`, `styles.css`) dan tulis penyesuaian hanya di bagian akhir `store.css`.
- **Admin (Tailwind v4)**: tanpa `tailwind.config.js`; token di `@theme` `resources/css/app.css`: `primary` `#10483c` (hover `#1e6451`), `honey` `#ffbf50`, `surface` `#f7f8f5`, `on-surface` `#132e27`, `on-surface-variant` `#53615a`. Kontrol form bersama ada di `Components/admin/CmsFormControls.tsx`.
- **Path Alias**: Gunakan `@/*` untuk impor dari `resources/js/*` (sesuai `tsconfig.json`).
- **Notifikasi Toast**: Gunakan helper di `resources/js/utils/notify.ts` (`notifySuccess`, `notifyError`, `notifyCreated`, `notifyUpdated`, `notifyDeleted`, dll.) alih-alih memanggil `toast` mentah secara tidak konsisten.
- **Dialog Konfirmasi**: Gunakan `@/Components/ui/confirm-dialog` / `alert-dialog` (Radix UI) untuk aksi destruktif, bukan `window.confirm()`.

---

## 8. Standar Kode & Keamanan

### PHP / Laravel
- Gunakan `declare(strict_types=1);` pada semua file baru di `app/` (controller, request, resource, DTO, support, middleware).
- Gunakan `final class` / `final readonly class` dan constructor property promotion.
- Gunakan `FormRequest` untuk validasi kompleks dan selalu cek autentikasi pada `authorize()` untuk endpoint admin (`return $this->user() !== null;`).
- Selalu escape karakter wildcard SQL `LIKE` (`\\`, `%`, `_`) saat menerima input pencarian user.
- Format kode PHP dengan Laravel Pint (`./vendor/bin/pint`).

### TypeScript / React
- TypeScript berjalan dengan `"strict": true` — hindari `any`; definisikan interface eksplisit di `resources/js/types/domain.ts`.
- Ikuti aturan `.eslintrc.json` dan `.prettierrc` (`singleQuote: true`, auto-organize imports, Tailwind class sorting).
- Selalu jalankan `npm run build` (`tsc && vite build`) untuk memastikan tidak ada error tipe maupun bundling sebelum menyelesaikan pekerjaan frontend.

### Keamanan
- `App\Http\Middleware\SecurityHeaders` aktif pada seluruh route `web` (`bootstrap/app.php`), mengatur `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, CSP (`SECURITY_CSP_ENABLED`, `SECURITY_CSP_REPORT_ONLY`), dan HSTS opsional (`SECURITY_HSTS_ENABLED`).
- `vite.config.js` mengikat dev server ke `127.0.0.1` dengan `allowedHosts` dan `cors` terbatas pada localhost.
- Variabel environment penting untuk production:
  - `APP_ENV=production`, `APP_DEBUG=false`
  - `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`
  - `VITE_WHATSAPP_NUMBER=628xxxxxxxxxx` (di-bake saat `npm run build`)

---

## 9. Perintah Pengembangan, Pengujian & Build

### Setup Awal
```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
```
> Akun admin hasil seeder: `admin@anggajaya.com` / `password` (`database/seeders/DatabaseSeeder.php`).

### Menjalankan Secara Lokal
```bash
# Opsional: nyalakan MySQL & phpMyAdmin lokal (port 3307 & 8181)
docker compose up -d

# Jalankan backend Laravel & dev server Vite
php artisan serve
npm run dev
```

### Verifikasi, Lint & Build
```bash
# Type-check + build production assets
npm run build

# Lint & auto-fix frontend
npm run lint

# Format PHP (Laravel Pint)
./vendor/bin/pint

# Jalankan test suite PHPUnit
php artisan test
```

---

## 10. Known Caveats & Jebakan Umum (Wajib Diperhatikan Agent)

1. **Bug/Batasan Hapus Gambar Banner di `ImageOptimizer::deleteMany()`**:
   `app/Support/ImageOptimizer.php` hanya menghapus file jika path diawali `'products/'` (`str_starts_with($path, 'products/')`). Padahal `BannerManagementController` menyimpan banner di direktori `'banners/'` lalu memanggil `deleteMany([$banner->image_path], $disk)`. Akibatnya file gambar banner lama tidak benar-benar terhapus dari storage kecuali guard prefix di `ImageOptimizer` diperluas (mis. mengizinkan `'banners/'`).
2. **Escape Wildcard `LIKE` di `HomeController`**:
   `Admin\ProductManagementController::index` sudah meng-escape `\\`, `%`, `_` sebelum query `LIKE`, sedangkan `HomeController::index` belum melakukan escaping tersebut. Saat menyentuh pencarian di `HomeController`, terapkan pola escape yang sama.
3. **Legacy Breeze Tests vs Route yang Dinonaktifkan**:
   File test bawaan Breeze (`RegistrationTest`, `PasswordResetTest`, `EmailVerificationTest`, `PasswordConfirmationTest`, `ProfileTest`) masih ada di `tests/Feature/`, sementara route registrasi/reset/profile sudah dihapus dari `routes/auth.php` dan `routes/web.php`. Jangan kaget jika test bawaan tersebut gagal saat menjalankan seluruh `php artisan test`; fokuskan atau perbarui test sesuai fitur aktif.
4. **Konfigurasi Database pada `phpunit.xml`**:
   Baris `DB_CONNECTION=sqlite` dan `DB_DATABASE=:memory:` di `phpunit.xml` saat ini **dikomentari**. Menjalankan `php artisan test` yang memakai `RefreshDatabase` akan menargetkan database aktif di `.env` Anda! Selalu pastikan `.env.testing` atau konfigurasi test aman sebelum menjalankan test destruktif.
5. **Perbedaan Pola Response `BrandManagementController`**:
   Berbeda dari controller admin lain yang mengembalikan `Inertia::render` / `RedirectResponse`, seluruh endpoint `/admin/brands*` mengembalikan `JsonResponse` untuk konsumsi `axios` inline pada halaman `Admin/Products.tsx`.
6. **Upload File pada Update Produk & Banner**:
   Karena keterbatasan PHP pada request `multipart/form-data` dengan HTTP method `PUT`, Inertia form update yang membawa file (`image_files` atau `image_file`) harus dikirim sebagai `POST` dengan field `_method: 'PUT'`.
7. **Dokumentasi Lama**:
   `README.md` masih berisi template bawaan Laravel, dan `implementation_plan.md` di root adalah catatan rencana audit keamanan historis (sebagian besar sudah diimplementasikan, beberapa detail seperti kolom `is_admin` tidak digunakan karena proyek memakai penutupan route registrasi + kolom `users.role`). Selalu jadikan kode aktual sebagai *source of truth*.
