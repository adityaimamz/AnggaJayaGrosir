<?php

declare(strict_types=1);

namespace App\Queries;

use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;

/** Query produk aktif untuk katalog dan pencarian cepat di toko. */
final class StorefrontProductQuery
{
    /** Urutan yang tersedia di katalog: Terlaris, Produk terbaru, Harga terendah, Harga tertinggi. */
    public const SORTS = ['best', 'newest', 'low', 'high'];

    /**
     * @return Builder<Product>
     */
    public static function active(): Builder
    {
        return Product::query()
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'brand:id,kode,keterangan']);
    }

    /**
     * Cari per kata: setiap kata harus muncul di nama, slug, kategori atau merek.
     * Karakter wildcard LIKE di-escape.
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public static function search(Builder $query, string $term): Builder
    {
        $words = array_slice(preg_split('/\s+/', trim($term), -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, 6);

        foreach ($words as $word) {
            $like = '%'.addcslashes($word, '\\%_').'%';

            $query->where(static function (Builder $subQuery) use ($like): void {
                $subQuery->where('name', 'like', $like)
                    ->orWhere('slug', 'like', $like)
                    ->orWhereHas('category', static fn (Builder $category) => $category->where('name', 'like', $like))
                    ->orWhereHas('brand', static fn (Builder $brand) => $brand
                        ->where('kode', 'like', $like)
                        ->orWhere('keterangan', 'like', $like));
            });
        }

        return $query;
    }

    /**
     * best = terlaris dulu lalu terbaru; newest = produk baru dulu lalu terbaru;
     * low/high = harga termurah per artikel.
     *
     * @param  Builder<Product>  $query
     * @return Builder<Product>
     */
    public static function sort(Builder $query, string $sort): Builder
    {
        return match ($sort) {
            'newest' => $query->orderByDesc('is_new')->latest()->orderByDesc('id'),
            'low' => $query->orderBy('min_price')->orderByDesc('id'),
            'high' => $query->orderByDesc('min_price')->orderByDesc('id'),
            default => $query->orderByDesc('is_best_seller')->latest()->orderByDesc('id'),
        };
    }

    /** Nilai `sort` dari URL; nilai lama (mis. best_seller) dipetakan ke "best". */
    public static function normalizeSort(string $sort): string
    {
        return in_array($sort, self::SORTS, true) ? $sort : 'best';
    }

    /**
     * Daftar dipisah koma dari URL, mis. "bra,produk-bayi".
     *
     * @return list<string>
     */
    public static function list(mixed $value): array
    {
        $items = is_array($value) ? $value : explode(',', (string) $value);

        return array_values(array_unique(array_filter(array_map(
            static fn (mixed $item): string => trim((string) $item),
            array_slice($items, 0, 30),
        ), static fn (string $item): bool => $item !== '')));
    }
}
