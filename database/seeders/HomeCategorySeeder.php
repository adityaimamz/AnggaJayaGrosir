<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Category;
use App\Models\HomeCategory;
use Illuminate\Database\Seeder;

/**
 * Enam kategori utama beranda. Idempoten: dicocokkan lewat judul, sehingga
 * menjalankan ulang tidak membuat duplikat dan tidak menimpa gambar/urutan
 * yang sudah diubah admin.
 */
final class HomeCategorySeeder extends Seeder
{
    /** @var list<array{title: string, slug: string}> */
    private const ITEMS = [
        ['title' => 'CD Wanita', 'slug' => 'celana-dalam-cewek'],
        ['title' => 'CD Pria', 'slug' => 'celana-dalam-cowok'],
        ['title' => 'Bra', 'slug' => 'bra'],
        ['title' => 'Produk Bayi', 'slug' => 'produk-bayi'],
        ['title' => 'Handuk', 'slug' => 'handuk'],
        ['title' => 'Atasan & Tanktop', 'slug' => 'oblong-atasan-tanktop'],
    ];

    public function run(): void
    {
        foreach (self::ITEMS as $index => $item) {
            $categoryId = Category::query()->where('slug', $item['slug'])->value('id');

            $homeCategory = HomeCategory::query()->firstOrCreate(
                ['title' => $item['title']],
                ['category_id' => $categoryId, 'sort_order' => $index + 1, 'is_active' => true],
            );

            if ($homeCategory->category_id === null && $categoryId !== null) {
                $homeCategory->update(['category_id' => $categoryId]);
            }
        }
    }
}
