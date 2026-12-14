# Revamp anggajaya.com: catatan serah terima

Terakhir diperbarui: 14 Desember 2026. Pemilik sudah memilih **Arah A (board A2)**. Frontend sudah dikerjakan; dokumen ini mencatat apa yang ada dan apa yang tersisa sebelum rilis.

## Status singkat

| Tahap | Status |
|---|---|
| 1. Rencana revamp | Disetujui pemilik |
| 2. Desain di artifact | **Arah A dipilih.** Beranda = HomeA/HomeAMobile, halaman lain = board A2. Board A lama dan semua board B hanya arsip |
| 3. Backend dan CMS | **Selesai, belum di-commit** (semua test baru lulus) |
| 4. Frontend | **Selesai, belum di-commit, belum dicek di browser.** Build, lint (file revamp), test dan pint lulus |

Aturan kerja dari pemilik: **jangan mengubah tampilan sebelum desainnya disetujui.** Urutannya: rencana, lalu desain di artifact, lalu persetujuan, baru kode.

## Desain (artifact)

- Canvas: https://claude.ai/artifact/9jSKH62JvsbLRrkcPV2QsC (slug `46b5f2d8-d565-4a3d-8a27-503f2d535883`)
- Halaman **"Arah baru (pilih A/B)"**:
  - `HomeA` + `HomeAMobile`, **Arah A "Profil toko"**: foto toko full-bleed dengan panel putih, angka besar bergaris, deretan merek, kategori 3×2 ubin besar, best seller dengan tab vertikal di kiri, keunggulan berdampingan foto toko 2, band CTA merah, footer gelap.
  - `HomeB` + `HomeBMobile`, **Arah B "Merah toko"**: hero dibagi bidang merah dan 2×2 kartu produk, kategori 6 kolom bentuk lengkung, best seller dengan 1 produk unggulan + 5 produk + ubin katalog, band kuning keunggulan, Cara Order zig-zag dengan screenshot besar.
- Halaman **"Arah A — halaman lain (v1)"** dan **"Arah B — halaman lain"** (14 Desember 2026): halaman situs selain beranda, satu board per halaman, layout baru (bukan turunan versi 1). Nama board sama untuk kedua arah, beda awalan `A` / `B`:

  | Board | Isi | Yang bisa diklik |
  |---|---|---|
  | `AKatalog` / `BKatalog` | /products: spanduk 3 slide, cari, 12 chip kategori, Merek & Urutkan, grid produk persegi, paginasi, empty state | slide, chip (memfilter), paginasi |
  | `AProduk` / `BProduk` | Detail desktop: galeri, harga mengikuti ukuran (CD Venna 503: M 59.000, L 62.000, XL 65.000 / Lusin), jumlah per lusin + subtotal, Keranjang, Pesan via WhatsApp, Wishlist, tab Deskripsi / Panduan ukuran, produk terkait | galeri, ukuran, jumlah, tab, wishlist |
  | `AProdukMobile` / `BProdukMobile` | Detail mobile 390×844, scroll di dalam board, bar aksi menempel di bawah | sama seperti desktop |
  | `AKeranjang` / `BKeranjang` | Keranjang + checkout WhatsApp 3 langkah (data, pratinjau nota WA-000042, lanjut ke WhatsApp). A: panel samping; B: modal | jumlah, hapus, tiap langkah checkout |
  | `ATestimoni` / `BTestimoni` | Testimoni + Galeri Bukti Packing & Pengiriman Kargo. Semua isi berupa placeholder `[…]` / kotak putus-putus | tombol "Ada isi / Kosong" untuk melihat empty state |
  | `ATentang` / `BTentang` | Tentang Kami + Hubungi Kami: 460+ artikel, 130+ merek, 12 kategori, 2 toko; 2 cabang dengan tombol Google Maps; strip WhatsApp; tanpa email | tombol Maps |
  | `AWishlist` / `BWishlist` | Wishlist 4 contoh produk + empty state | hapus, kembalikan isi |
  | `ADrawer` / `BDrawer` | Drawer menu mobile: cari, Home, Produk Katalog, Hubungi Kami, Testimoni, Tentang Kami, baris Wishlist, kartu CS WhatsApp | buka/tutup |
  | `AKatalogMobile` / `BKatalogMobile` | Katalog 390 px: spanduk, cari, chip kategori geser ke samping, Merek & Urutkan, grid 2 kolom, paginasi | spanduk, chip, paginasi |
  | `AKeranjangMobile` / `BKeranjangMobile` | Layar 390×844: daftar keranjang, bar total + "Pesan via WhatsApp" menempel di bawah, checkout 3 langkah sebagai lembar dari bawah | jumlah, hapus, tiap langkah checkout |
  | `ATestimoniMobile` / `BTestimoniMobile` | Testimoni + galeri 2 kolom (1 ubin besar + 6 ubin), placeholder | tombol "Ada isi / Kosong" |
  | `ATentangMobile` / `BTentangMobile` | Tentang + Hubungi Kami 390 px: angka 2×2, cara kerja, 2 cabang bertumpuk dengan tombol Maps, kartu WhatsApp | tombol Maps |
  | `AWishlistMobile` / `BWishlistMobile` | Wishlist 390 px (A: baris, B: kartu 2 kolom) + empty state | hapus, kembalikan isi |
  | `A404` / `B404` (+ `Mobile`) | Halaman 404: judul "Halaman ini tidak ada.", kotak cari, tombol Lihat katalog / Ke beranda, daftar halaman yang sering dibuka, 6 kategori utama, ajakan tanya admin via WhatsApp | tautan saja |
  | `AProdukTidakAda` / `BProdukTidakAda` (+ `Mobile`) | Tautan produk mati atau produk nonaktif: kotak cari terisi kata kunci dari slug (contoh "venna 501"), kartu "Tanyakan ke admin" dengan pesan WA yang sudah berisi tautannya, 4 produk "Masih tersedia di katalog" | tautan saja |

  - Bahasa visual A: editorial dan tenang, angka bergaris, foto toko besar, kartu tanpa bingkai, tombol sudut 12px, tab garis bawah, footer gelap.
  - Bahasa visual B: blok merah di atas tiap halaman, kartu unggulan besar, band kuning, tombol pil, chip berfoto, footer terang dengan garis merah 4px.
  - Placeholder di board (bukan data asli, diisi dari CMS/pemilik): ukuran panduan "00–00 cm", isi testimoni, foto packing, paragraf profil tambahan, data penerima di nota contoh.
- Halaman **"Arah A2 — layout baru"** (14 Desember 2026): pemilik menilai halaman lain Arah A "mirip yang existing" dan minta layout A dirombak supaya lebih segar. Warna, logo, header 3 slot dan footer tetap A; yang dirombak susunan tiap halaman. Board A lama dipindah ke halaman **"Arah A — halaman lain (v1)"** dan tidak dihapus. Baris atas canvas berisi board desktop, baris bawah (y 4400) board mobile. Semua tautan di board A2 menuju board A2, **kecuali Home yang masih ke `HomeA`** (beranda belum dirombak).

  | Board (desktop / mobile) | Konsep | Yang bisa diklik |
  |---|---|---|
  | `A2Katalog` / `A2KatalogMobile` | Judul besar + angka bergaris, cari garis bawah. Desktop: rail kategori menempel di kiri + kartu bantuan WA; mobile: tab kategori garis bawah. Tombol **Kartu / Daftar harga** (daftar harga = tabel Artikel, Kategori, Kemasan, Harga). Strip gelap "Stok di rak toko lebih lengkap" setelah 6 kartu. Contoh pilihan Merek hanya contoh | kategori, Kartu/Daftar, spanduk, empty state |
  | `A2Produk` / `A2ProdukMobile` | Dua foto lebar berdampingan; tabel **Pesan per ukuran** (ukuran, harga/lusin, stepper, subtotal) untuk mengisi beberapa ukuran sekaligus; ringkasan pesanan menempel di kanan. Mobile: bar bawah tetap (wishlist, Tambah, WA) | stepper, wishlist, galeri, akordeon |
  | `A2Keranjang` / `A2KeranjangMobile` | Satu kolom tengah, tiga langkah akordeon (Periksa pesanan, Data pengiriman, Invoice & WhatsApp); langkah selesai menampilkan ringkasan + tombol Ubah. Mobile: tombol di bar bawah berganti per langkah | langkah, Ubah, jumlah, hapus, empty state |
  | `A2Wishlist` / `A2WishlistMobile` | "Bandingkan sebelum kulak": tabel bandingkan (kategori, kemasan, harga, ukuran) + slot "Tambah dari katalog". Mobile: kolom digeser ke samping | hapus, kembalikan isi |
  | `A2Testimoni` / `A2TestimoniMobile` | Satu dinding campuran ulasan dan foto (masonry), tab Semua / Ulasan / Foto packing / Foto kargo, band gelap ajakan kirim foto lewat WA. Semua isi placeholder | tab, Ada isi / Kosong |
  | `A2Tentang` / `A2TentangMobile` | Foto toko 1 penuh dengan panel judul menumpuk, angka bergaris, 2 kartu cabang + Maps, "Cara kami bekerja" 01–03, FAQ akordeon (hanya fakta yang diketahui), penyusun pesan WA dengan topik | FAQ, topik pesan |
  | `A2Menu` | Menu mobile layar penuh: cari, tautan besar bernomor 01–06, kategori, tombol WA menempel di bawah. Pengganti `ADrawer` | tautan |
  | `A2404`, `A2ProdukTidakAda` (+ `Mobile`) | Sama dengan A404/AProdukTidakAda, tautannya diarahkan ke board A2 | tautan |

  - Perubahan logika yang perlu disetujui: tabel **Pesan per ukuran** di halaman produk menambahkan beberapa baris keranjang sekaligus (satu baris per ukuran, jumlah boleh 0). Ini di luar rencana awal "restyle tanpa mengubah logika"; `CartItem` dan checkout tidak perlu berubah karena tiap ukuran tetap satu item.
  - Langkah checkout A2 berada di halaman keranjang (bukan modal/panel). Alur server (`POST /checkout/wa-orders`, nota PNG, buka WA) tetap sama.
- Halaman **"Arah B — riset warna"** (14 Desember 2026): pemilik tidak suka kombinasi warna B (merah + kuning besar + navy). Board `RisetWarnaB` berisi diagnosis, prinsip (60-30-10, netral hangat, uji kontras WCAG 2.2) dan 4 palet: 1 Pasir & Espresso, 2 Blush & Arang, 3 Hijau Logo & Krem, 4 Espresso dengan merah sebagai aksen (rekomendasi). Masing-masing diterapkan ke `HomeB*` dan `BKatalogMobile*` (mis. `HomeBEspresso`). Merah `#D42D00` tetap di semua palet. Board B lain belum diwarnai ulang; menunggu pilihan palet.
- Halaman **"Versi 1 (sebelumnya)"**: desain pertama untuk semua halaman. Pemilik menilainya "masih mirip desain lama". **Bukan acuan layout**; hanya acuan daftar konten dan fitur. Board-nya tidak dihapus.
- Halaman **"Admin CMS"**: mockup Pengaturan Website (4 tab) dan Konten (Kategori Utama, Testimoni, Galeri, flag produk). Tidak dibuat dua versi; gaya admin diseragamkan setelah arah dipilih.
- Setelah pemilik memilih (A, B, atau gabungan): rapikan board pilihan sesuai catatan pemilik, minta persetujuan akhir, baru tulis kode.
- Semua halaman toko sudah punya versi desktop dan mobile untuk kedua arah. Drawer dan detail produk mobile menaut ke board mobile. Board mobile yang panjang berukuran setinggi halaman (tingginya diukur dari render); keranjang mobile berupa satu layar 390×844 yang di-scroll di dalam.
- Halaman galat belum ada di kode: sekarang `ProductController::show` memakai `firstOrFail()` sehingga produk nonaktif/tidak ada jatuh ke halaman 404 bawaan Laravel. Saat implementasi: render halaman Inertia untuk 404 (handler exception di `bootstrap/app.php`), bedakan rute `/product/{slug}` agar memakai tampilan "produk tidak ditemukan"; kata kunci cari diambil dari slug; produk "masih tersedia" = terlaris di kategori yang sama bila produk nonaktif masih ada, selain itu terlaris umum.
- Belum ada di desain: kategori ke-12 (baru 11 nama kategori yang diketahui, chip "Semua" dihitung sebagai chip ke-12); foto kedua Venna 503 masih meminjam foto Venna 505.

### Keputusan desain yang sudah tetap (berlaku untuk A maupun B)
- Header 3 slot: menu kiri, logo tengah, keranjang kanan dengan badge. Ikon telepon, cari, home dan wishlist dihapus dari header.
- Drawer berisi: kolom cari, Home, Produk Katalog, Hubungi Kami, Testimoni, Tentang Kami, baris Wishlist, kartu CS WhatsApp. Tidak ada Blog.
- Urutan beranda: pengumuman, header, hero (CTA WA, tombol katalog, 3 statistik CMS), 6 kategori utama, best seller (tab), 4 keunggulan, Cara Order 5 langkah, footer (tanpa email).
- **Satu harga** di kartu: harga varian termurah + `unitLabel`, mis. "Rp59.000 / Lusin". Tanpa harga coret, diskon atau rentang harga. Di halaman detail, harga mengikuti ukuran yang dipilih.
- Token warna (lolos WCAG):

  | Token | Nilai | Catatan |
  |---|---|---|
  | brand | `#D42D00` | hover `#B82700` |
  | brand-soft | `#FFF1EC` | teks `#9A2100` |
  | accent | `#FDB852` | badge TERLARIS, selalu teks gelap |
  | ink | `#0F172A` | |
  | muted | `#64748B` | |
  | line | `#E2E8F0` | |
  | surface | `#FFFFFF` / `#F5F4F1` | |
  | tombol WhatsApp | `#15803D` | `#16A34A` dengan teks putih tidak lolos kontras |

- Font: Plus Jakarta Sans 800 untuk judul, Inter untuk UI (menggantikan Public Sans), `tabular-nums` untuk harga dan angka.
- Hindari: gradien ungu/neon, glassmorphism, bayangan tebal, ikon emoji, eyebrow huruf kapital berjarak.
- Foto produk dari situs live sering memuat **teks di dalam gambar**: pakai ubin **persegi** agar teks tidak terpotong.
- Board versi 1 sempat menampilkan foto toko 1 miring karena tag EXIF hilang saat diperkecil. Di kode, `ImageOptimizer` (Intervention v3) sudah meluruskan orientasi otomatis saat GD aktif. Foto statis di `public/` (mis. `cabang_1.jpeg`, EXIF orientation 6) tampil benar di browser, tetapi **jangan di-resize tanpa `exif_transpose`**.

## Yang sudah dikerjakan di sesi ini (backend)

Semua perubahan **belum di-commit** (branch `main`). Tampilan situs yang sekarang **tidak berubah**: route `/` dan `/products` masih memakai `HomeController` + halaman `PublicHome`.

### Database (migrasi baru, jalankan `php artisan migrate`)
| Migrasi | Isi |
|---|---|
| `2026_12_13_100000_create_site_settings_table` | `key` (unik) + `value` JSON per grup |
| `2026_12_13_100100_create_home_categories_table` | `title`, `category_id` (nullable, null on delete), `image_path`, `sort_order`, `is_active` |
| `2026_12_13_100200_create_testimonials_table` | `customer_name`, `shop_name`, `city_role`, `review`, `photo_path`, `sort_order`, `is_active` |
| `2026_12_13_100300_create_shipment_proofs_table` | `image_path`, `caption`, `sort_order`, `is_active` |
| `2026_12_13_100400_add_highlight_badge_to_products_table` | `products.highlight_badge` (null / `TERLARIS` / `BARU`). Diisi `BARU` untuk produk `is_new`. Kolom `badge` lama **tidak diubah** |

### Kode baru
- `config/site.php`: default konten CMS (pengumuman, hero, kontak, sosial, footer, tentang kami). Angka statistik sengaja kosong; testimoni tidak di-seed (jangan mengarang).
- `app/Support/SiteSettings.php`: gabungan default + DB, di-cache selamanya (`site_settings.v1`, dihapus otomatis saat admin menyimpan). Jika tabel belum dimigrasi, otomatis memakai default.
- `app/Support/MediaUrl.php`: path disk ke URL publik.
- `app/Queries/HomeCategoryQuery.php`: kategori utama + jumlah produk aktif + foto cadangan (produk aktif terbaru) bila admin belum mengunggah thumbnail. Batas di beranda: 6.
- Model: `SiteSetting`, `HomeCategory`, `Testimonial`, `ShipmentProof` (beserta factory). `Product` mendapat `HIGHLIGHT_BADGES` dan accessor `unit_label` (normalisasi `min_order`: "LUSIN", "(1/2 LUSIN)", "(½ lusin)" menjadi "Lusin" / "½ Lusin" / "Pack" / "Pcs" / "Kodi"; default "Lusin").
- Resource: `HomeCategoryResource`, `TestimonialResource`, `ShipmentProofResource`. `ProductSummaryResource` sekarang juga mengirim `highlightBadge` dan `unitLabel`.
- Controller publik:
  - `LandingController` (props `homeCategories`, `bestSellers`; maks. 36 produk, tab kategori difilter di klien). **Belum dipasang ke `/`.**
  - `TestimonialPageController` → `/testimoni` (page `Testimonials`).
  - `AboutPageController` → `/tentang-kami` (page `About`, props `facts` berisi jumlah nyata dari DB).
- Controller admin (semua di bawah middleware `auth`, prefix `/admin`):
  - `SiteSettingController`: `GET /admin/site-settings` (page `Admin/SiteSettings`), `PUT /admin/site-settings/{group}`. Grup: `announcement`, `hero`, `contact`, `social`, `footer`, `about`. Grup `hero` dan `about` menerima `image_file` / `remove_image`.
  - `HomeCategoryManagementController`: `/admin/home-categories` (page `Admin/HomeCategories`).
  - `TestimonialManagementController`: `/admin/testimonials` (page `Admin/Testimonials`).
  - `ShipmentProofManagementController`: `/admin/shipment-proofs` (page `Admin/ShipmentProofs`). Unggah hingga 12 foto sekaligus.
  - Upload saat update tetap dikirim sebagai `POST` + `_method: 'PUT'`.
- FormRequest: `UpdateSiteSettingsRequest` (validasi per grup; nomor WA harus `62…`), `SaveHomeCategoryRequest`, `SaveTestimonialRequest`, `StoreShipmentProofRequest`, `UpdateShipmentProofRequest`. Form produk admin menerima `highlight_badge` opsional; bila field tidak dikirim, nilai lama dipertahankan.
- `HandleInertiaRequests`: shared prop **`site`** (camelCase, mis. `site.contact.whatsappNumber`, `site.hero.stats`, `site.hero.imageUrl`).
- `HomeCategorySeeder` (dipanggil dari `DatabaseSeeder`): 6 kategori utama berdasarkan slug live (`celana-dalam-cewek`, `celana-dalam-cowok`, `bra`, `produk-bayi`, `handuk`, `oblong-atasan-tanktop`). Idempoten dan tidak menimpa perubahan admin.
- Tipe TypeScript disinkronkan: `resources/js/types/domain.ts` (`HighlightBadge`, `SiteSettings`, `HomeCategoryItem`, `TestimonialItem`, `ShipmentProofItem`, `LandingPageProps`, `TestimonialPageProps`, `AboutPageProps`, `AdminSiteSettingsProps`) dan `PageProps.site` di `index.d.ts`.

### Perbaikan bug
- `ImageOptimizer`: guard hapus file tidak lagi hanya `products/`. Daftar `MANAGED_DIRECTORIES` = products, banners, home-categories, testimonials, shipments, site; path yang mengandung `..` ditolak. Ini memperbaiki banner lama yang tidak pernah terhapus.
- `HomeController`: input pencarian sekarang di-escape (`\`, `%`, `_`) sebelum `LIKE`.

### Test
- `.env.testing` (masuk `.gitignore`) memakai SQLite `:memory:`. `tests/TestCase.php` **menolak berjalan** bila database bukan `:memory:` atau tidak berakhiran `_test`, dan memanggil `withoutVite()`.
- Test baru: `tests/Feature/Revamp/*` dan `tests/Unit/RevampHelpersTest.php`. Hasilnya **39 lulus, 1 dilewati**. Yang dilewati adalah escape LIKE, yang hanya bisa diuji di MySQL.
- 19 test Breeze lama (registrasi, reset password, profil) tetap gagal, sesuai catatan di AGENTS.md karena route-nya sengaja dihapus.
- `ExampleTest` diperbaiki (ditambah `RefreshDatabase`).
- MySQL docker (`angga_jaya_mysql`, port 3307) sudah dinyalakan. **Password root di volume yang ada tidak cocok** dengan `secret` di docker-compose, dan user `angga_jaya` hanya punya akses ke DB `angga_jaya`. Jadi DB `angga_jaya_test` belum bisa dibuat. Untuk menguji di MySQL, buat DB itu dengan root, lalu ganti blok DB di `.env.testing` (contohnya ada di file tersebut).

## Frontend (Arah A, sudah dikerjakan)

Catatan pemilik dari WhatsApp yang menimpa canvas:
- Statistik hero: 3 angka dalam **satu baris** (Lusin terjual / Mitra reseller / Kota tujuan kirim).
- Strip merek berupa **logo** (tabel baru `brand_logos`, maks 6, upload dari admin), bergerak seperti running text.
- Tab kategori best seller **bergeser ke samping**, tidak turun baris.
- Cari dan filter hanya di `/products` (lewat "Lihat katalog lengkap").

Keputusan lain dari pemilik:
- "Pesan per ukuran" menambah satu baris keranjang per varian. Stepper melompat 0 → `min_order_qty`, dan turun di bawah minimum kembali ke 0.
- Nomor WA mengikuti data sekarang (tautan dari `whatsappNumber`, tampilan dari `phoneDisplay`, keduanya dari CMS).
- Konten kosong diisi data contoh (lihat DemoContentSeeder di bawah).

### Halaman dan route
| URL | Halaman | Catatan |
|---|---|---|
| `/` | `Pages/Home.tsx` (`LandingController`) | Hero, statistik, logo merek, kategori, best seller, keunggulan, Cara Order native, CTA |
| `/products` | `Pages/Catalog.tsx` (`HomeController`) | Pencarian, rail kategori, merek, urutan, tampilan Kartu/Daftar harga, banner hanya bila tanpa filter |
| `/product/{slug}` | `Pages/ProductDetail.tsx` | Tabel "Pesan per ukuran", ringkasan sticky, bar bawah mobile, produk terkait (prop baru `related`). "Pesan via WhatsApp" memasukkan ke keranjang lalu membuka `/cart` |
| `/cart` | `Pages/Cart.tsx` | Checkout 3 langkah dalam halaman (menggantikan `CheckoutModal`). Tombol WA aktif setelah nota PNG diunduh |
| `/wishlist` | `Pages/Wishlist.tsx` | Tabel perbandingan |
| `/tentang-kami` | `Pages/About.tsx` | Termasuk cabang/kontak (`#hubungi`) dan FAQ |
| `/kontak` | redirect 301 ke `/tentang-kami#hubungi` | `Contact.tsx` dihapus |
| `/testimoni` | `Pages/Testimonials.tsx` | Ulasan + foto packing, dengan empty state |
| 404 | `Pages/Errors/NotFound.tsx`, `Errors/ProductNotFound.tsx` | Lewat `App\Support\StorefrontNotFound` (handler di `bootstrap/app.php`); produk nonaktif/tidak ada menampilkan saran produk |

Admin baru: `Admin/SiteSettings` (6 tab), `Admin/HomeCategories`, `Admin/Testimonials`, `Admin/ShipmentProofs`, `Admin/BrandLogos`, grup menu "Konten Website" di sidebar. Di form produk: `highlight_badge` dan dropdown Satuan.

Dihapus: `FloatingMobileMenu.tsx`, `CheckoutModal.tsx`, `PublicHome.tsx`, `Contact.tsx`.

Komponen dan helper baru: `Components/store/*`, `lib/{format,storage,whatsapp,ui,product}.ts`, `hooks/{useStoredList,useSite}.ts`. Prop bersama baru `navCategories` (dari `HandleInertiaRequests`).

### Data contoh (dummy)
- `php artisan db:seed --class=DemoContentSeeder` (tidak dipanggil `DatabaseSeeder`). Seeder ini hanya mengisi nilai yang masih kosong:
  - Angka hero dengan label "(contoh)".
  - Link sosial generik.
  - 4 testimoni berawalan "[Contoh]".
  - 2 foto kiriman dari `public/cabang_*.jpeg`.
  - 6 logo SVG contoh (`brand-logos/contoh-*.svg`).
- **Ganti semuanya dengan data asli dari CMS sebelum rilis.**
- Nilai panduan ukuran (cm) sengaja **tidak** diisi dummy agar pelanggan tidak salah beli. Bila kosong, halaman detail menampilkan teks "tanyakan via WhatsApp".

### Yang belum / catatan
- **Belum dicek di browser** (360–1440 px). Lakukan uji klik penuh: tambah ke keranjang, checkout, unduh nota, buka WA, dan semua halaman admin baru.
- Cara Order dibuat sebagai mockup native di Beranda, bukan screenshot. Script puppeteer `capture-cara-order.mjs` **tidak** dibuat.
- Banner "Cara Order" lama di admin Spanduk sebaiknya dinonaktifkan.
- `npm run lint` (eslint --fix seluruh repo) memformat ulang sekitar 35 file lama yang tidak disentuh. Yang dijalankan hanya eslint pada file revamp. `Admin/Products.tsx` masih punya error prettier lama di baris yang tidak disentuh.
- `php artisan test`: 53 lulus, 1 skip. 19 gagal semuanya test Breeze lama (route sengaja dihapus).

### Langkah deploy
1. `php artisan migrate` (termasuk `brand_logos`).
2. `php artisan db:seed --class=HomeCategorySeeder`.
3. Opsional, hanya untuk pratinjau: `php artisan db:seed --class=DemoContentSeeder`.
4. `npm run build` dengan `VITE_WHATSAPP_NUMBER` terisi.
5. `php artisan cache:clear`.
6. `php artisan storage:link` bila belum ada.

## Pertanyaan yang masih terbuka untuk pemilik
1. Nama kategori ke-12 dan ukuran panduan (cm) per artikel.
2. **Nomor WhatsApp:** pemilik memutuskan memakai data yang ada. Tautan `6285133842871` dan tampilan `0851-3384-2671` masih berbeda satu digit; bisa diperbaiki dari CMS kapan saja.
3. Angka statistik hero yang asli, link Instagram/Facebook/TikTok, testimoni asli dan foto packing. Untuk sementara diisi data contoh (DemoContentSeeder); ganti dari CMS.
4. Password root MySQL docker (hanya diperlukan bila ingin test di MySQL).
5. `AGENTS.md`, `CLAUDE.md` dan semua perubahan revamp belum di-commit.
