<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Tampilan toko baru memakai teks dari desain. Nilai CMS yang masih sama
 * dengan default lama (belum pernah diubah admin) diganti ke teks baru;
 * nilai yang sudah diubah admin dibiarkan.
 */
return new class extends Migration
{
    /** @var array<string, array<string, array{0: mixed, 1: mixed}>> grup => kunci => [lama, baru] */
    private const COPY = [
        'announcement' => [
            'items' => [
                [
                    'Grosir pakaian dalam per lusin, 460+ artikel siap kirim',
                    'Pesan via WhatsApp, Senin–Sabtu 08.00–17.00 WIB',
                    'Kirim ke seluruh Indonesia lewat kargo pilihan Anda',
                ],
                [
                    'Kirim ke seluruh Indonesia lewat kargo pilihan Anda',
                    'Belanja grosir per lusin untuk toko & reseller',
                ],
            ],
        ],
        'hero' => [
            'eyebrow' => ['Dua toko grosir di Jatiuwung dan Curug, Tangerang', 'Dua toko di Tangerang'],
            'title' => ['Pemasok pakaian dalam untuk toko dan reseller.', 'Grosir pakaian dalam'],
            'subtitle' => [
                'Celana dalam, bra, singlet, handuk dan perlengkapan bayi dari merek yang laris. Harga per lusin, pesan lewat WhatsApp, dikirim lewat kargo ke seluruh Indonesia.',
                'Belanja per lusin dari merek pilihan. Mulai dari celana dalam, bra, singlet, hingga perlengkapan bayi dan handuk.',
            ],
        ],
        'footer' => [
            'description' => [
                'Grosir pakaian dalam, singlet, handuk dan perlengkapan bayi untuk toko dan reseller di seluruh Indonesia. Dua toko fisik di Tangerang.',
                'Angga Jaya Grosir menyediakan pakaian dalam dan kebutuhan harian untuk toko dan reseller di seluruh Indonesia.',
            ],
        ],
        'about' => [
            'title' => ['Tentang Angga Jaya', 'Kenal lebih dekat dengan Angga Jaya'],
            'body' => [
                'Angga Jaya adalah toko grosir pakaian dalam, singlet, handuk dan perlengkapan bayi dengan dua toko fisik di Tangerang. Kami melayani toko dan reseller dari seluruh Indonesia lewat WhatsApp, dengan pengiriman memakai kargo pilihan pelanggan.',
                'Dari dua toko di Tangerang, kami memasok pakaian dalam, singlet, handuk, dan perlengkapan bayi untuk toko dan reseller di seluruh Indonesia.',
            ],
        ],
    ];

    /** Nama cabang dan label statistik lama → baru. */
    private const BRANCH_NAMES = ['Toko Angga Jaya 1' => 'Toko Jatiuwung', 'Toko Angga Jaya 2' => 'Toko Curug'];

    private const STAT_LABELS = ['Kota tujuan kirim' => 'Kota tujuan'];

    public function up(): void
    {
        $this->apply(fromIndex: 0, toIndex: 1, branches: self::BRANCH_NAMES, labels: self::STAT_LABELS);
    }

    public function down(): void
    {
        $this->apply(fromIndex: 1, toIndex: 0, branches: array_flip(self::BRANCH_NAMES), labels: array_flip(self::STAT_LABELS));
    }

    /**
     * @param  array<string, string>  $branches
     * @param  array<string, string>  $labels
     */
    private function apply(int $fromIndex, int $toIndex, array $branches, array $labels): void
    {
        if (! DB::getSchemaBuilder()->hasTable('site_settings')) {
            return;
        }

        foreach (DB::table('site_settings')->get(['id', 'key', 'value']) as $row) {
            $value = json_decode((string) $row->value, true);

            if (! is_array($value)) {
                continue;
            }

            $changed = false;

            foreach (self::COPY[$row->key] ?? [] as $field => $pair) {
                if (array_key_exists($field, $value) && $value[$field] === $pair[$fromIndex]) {
                    $value[$field] = $pair[$toIndex];
                    $changed = true;
                }
            }

            if ($row->key === 'contact' && is_array($value['branches'] ?? null)) {
                foreach ($value['branches'] as $i => $branch) {
                    $name = is_array($branch) ? ($branch['name'] ?? null) : null;
                    if (is_string($name) && isset($branches[$name])) {
                        $value['branches'][$i]['name'] = $branches[$name];
                        $changed = true;
                    }
                }
            }

            if ($row->key === 'hero' && is_array($value['stats'] ?? null)) {
                foreach ($value['stats'] as $i => $stat) {
                    $label = is_array($stat) ? ($stat['label'] ?? null) : null;
                    if (is_string($label) && isset($labels[$label])) {
                        $value['stats'][$i]['label'] = $labels[$label];
                        $changed = true;
                    }
                }
            }

            if ($changed) {
                DB::table('site_settings')->where('id', $row->id)->update([
                    'value' => json_encode($value, JSON_UNESCAPED_UNICODE),
                    'updated_at' => now(),
                ]);
            }
        }

        Cache::forget('site_settings.v1');
        Cache::forget('site_settings.v2');
    }
};
