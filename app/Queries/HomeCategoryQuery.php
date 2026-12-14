<?php

declare(strict_types=1);

namespace App\Queries;

use App\Http\Resources\HomeCategoryResource;
use App\Models\HomeCategory;
use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;

final class HomeCategoryQuery
{
    /** Jumlah kategori utama yang tampil di beranda. */
    public const LANDING_LIMIT = 6;

    /**
     * @return list<array<string, mixed>>
     */
    public function forLanding(): array
    {
        $items = HomeCategory::query()
            ->where('is_active', true)
            ->ordered()
            ->with('category:id,name,slug')
            ->limit(self::LANDING_LIMIT)
            ->get();

        return $this->present($items);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function forAdmin(): array
    {
        $items = HomeCategory::query()
            ->ordered()
            ->with('category:id,name,slug')
            ->get();

        return $this->present($items);
    }

    /**
     * Lengkapi tiap baris dengan jumlah produk aktif dan foto cadangan
     * (gambar produk aktif terbaru) bila admin belum mengunggah thumbnail.
     *
     * @param  Collection<int, HomeCategory>  $items
     * @return list<array<string, mixed>>
     */
    private function present(Collection $items): array
    {
        $categoryIds = $items->pluck('category_id')->filter()->unique()->values();

        $counts = $categoryIds->isEmpty() ? collect() : Product::query()
            ->where('is_active', true)
            ->whereIn('category_id', $categoryIds)
            ->selectRaw('category_id, COUNT(*) as aggregate')
            ->groupBy('category_id')
            ->pluck('aggregate', 'category_id');

        $fallbacks = [];
        foreach ($items as $item) {
            if ($item->image_path !== null || $item->category_id === null || array_key_exists($item->category_id, $fallbacks)) {
                continue;
            }

            $fallbacks[$item->category_id] = Product::query()
                ->where('is_active', true)
                ->where('category_id', $item->category_id)
                ->whereNotNull('image')
                ->latest('id')
                ->value('image');
        }

        return $items->map(static function (HomeCategory $item) use ($counts, $fallbacks): array {
            $item->setAttribute('product_count', (int) ($counts[$item->category_id] ?? 0));
            $item->setAttribute('fallback_image', $fallbacks[$item->category_id] ?? null);

            return HomeCategoryResource::make($item)->resolve();
        })->values()->all();
    }
}
