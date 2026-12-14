<?php

namespace Database\Seeders;

use App\Models\BrandLogo;
use App\Models\ShipmentProof;
use App\Models\Testimonial;
use App\Support\ImageOptimizer;
use App\Support\SiteSettings;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Isi CONTOH untuk pratinjau revamp (diminta pemilik: "isi pakai dummy dulu").
 * Tidak dipanggil DatabaseSeeder. Jalankan manual:
 *   php artisan db:seed --class=DemoContentSeeder
 * Semua isi ditandai "contoh" dan harus diganti admin lewat CMS sebelum
 * situs dipakai pelanggan. Hanya mengisi bagian yang masih kosong.
 */
class DemoContentSeeder extends Seeder
{
    private const LOGOS = ['Venna', 'Rider', 'Sorex', 'Agree', 'Twinerry', 'Lidily'];

    public function run(SiteSettings $settings, ImageOptimizer $optimizer): void
    {
        $disk = (string) config('media.disk', 'public');

        $hero = $settings->group('hero');
        $stats = $hero['stats'] ?? [];
        if (collect($stats)->every(static fn (array $stat): bool => trim((string) ($stat['value'] ?? '')) === '')) {
            $settings->update('hero', ['stats' => [
                ['value' => '10.000+', 'label' => 'Lusin terjual (contoh)'],
                ['value' => '250+', 'label' => 'Mitra reseller (contoh)'],
                ['value' => '120+', 'label' => 'Kota tujuan kirim (contoh)'],
            ]]);
        }

        $social = $settings->group('social');
        if (empty($social['instagram']) && empty($social['facebook']) && empty($social['tiktok'])) {
            $settings->update('social', [
                'instagram' => 'https://www.instagram.com/',
                'facebook' => 'https://www.facebook.com/',
                'tiktok' => 'https://www.tiktok.com/',
            ]);
        }

        if (Testimonial::query()->doesntExist()) {
            $reviews = [
                ['Ibu Sari', 'Toko Berkah', 'Serang · reseller', '[Contoh] Barang sampai rapi, packing kuat. Admin cepat balas soal stok ukuran.'],
                ['Pak Dedi', 'Grosir Dedi', 'Lampung · toko', '[Contoh] Sudah tiga kali kulak di sini, harga per lusin jelas dan tidak berubah-ubah.'],
                ['Mbak Rina', null, 'Bandung · reseller online', '[Contoh] Pesan lewat website gampang, tinggal kirim invoice ke WhatsApp.'],
                ['Koh Andi', 'Toko Sinar', 'Palembang · toko', '[Contoh] Kargo pilihan sendiri jadi ongkir lebih hemat.'],
            ];
            foreach ($reviews as $index => [$name, $shop, $city, $review]) {
                Testimonial::query()->create([
                    'customer_name' => $name,
                    'shop_name' => $shop,
                    'city_role' => $city,
                    'review' => $review,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ]);
            }
        }

        if (ShipmentProof::query()->doesntExist()) {
            $photos = [
                ['cabang_1.jpeg', '[Contoh] Packing pesanan di Toko 1'],
                ['cabang_2.jpeg', '[Contoh] Barang siap dikirim dari Toko 2'],
            ];
            foreach ($photos as $index => [$file, $caption]) {
                $source = public_path($file);
                if (! is_file($source)) {
                    continue;
                }
                ShipmentProof::query()->create([
                    'image_path' => $optimizer->storeOptimizedFromPath($source, $disk, 'shipments/contoh-'.($index + 1).'.webp'),
                    'caption' => $caption,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ]);
            }
        }

        if (BrandLogo::query()->doesntExist()) {
            foreach (self::LOGOS as $index => $name) {
                $path = 'brand-logos/contoh-'.strtolower($name).'.svg';
                Storage::disk($disk)->put($path, $this->logoSvg($name), ['visibility' => 'public']);
                BrandLogo::query()->create([
                    'name' => $name,
                    'image_path' => $path,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ]);
            }
        }

        $settings->flush();
    }

    /** Logo tulisan sederhana (contoh) sampai admin mengunggah logo asli. */
    private function logoSvg(string $name): string
    {
        $text = htmlspecialchars($name, ENT_XML1);

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="96" viewBox="0 0 240 96">
  <rect width="240" height="96" fill="#ffffff"/>
  <ellipse cx="120" cy="48" rx="110" ry="40" fill="none" stroke="#475569" stroke-width="5"/>
  <text x="120" y="60" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="34" fill="#334155">{$text}</text>
</svg>
SVG;
    }
}
