<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\BrandLogoResource;
use App\Http\Resources\ProductSummaryResource;
use App\Models\BrandLogo;
use App\Models\Product;
use App\Queries\HomeCategoryQuery;
use App\Queries\StorefrontProductQuery;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/** Beranda (route "/"). Katalog lengkap ada di /products (HomeController). */
final class LandingController extends Controller
{
    /** Kartu yang tampil di bagian "Produk terlaris" (per tab kategori). */
    public const GRID_LIMIT = 6;

    public function __invoke(HomeCategoryQuery $homeCategories): Response
    {
        return Inertia::render('Store/Home', $this->props($homeCategories));
    }

    /**
     * @return array{homeCategories: list<array<string, mixed>>, featured: list<array<string, mixed>>, categoryProducts: array<string, list<array<string, mixed>>>, brandLogos: list<array<string, mixed>>}
     */
    public function props(HomeCategoryQuery $homeCategories): array
    {
        $categories = $homeCategories->forLanding();

        // Tab "Semua": produk terlaris, dilengkapi produk terbaru bila kurang dari 6.
        $featured = Product::query()
            ->where('is_active', true)
            ->where('is_best_seller', true)
            ->with('category:id,name,slug')
            ->latest('updated_at')
            ->limit(self::GRID_LIMIT)
            ->get();

        if ($featured->count() < self::GRID_LIMIT) {
            $featured = $featured->concat(
                Product::query()
                    ->where('is_active', true)
                    ->whereKeyNot($featured->modelKeys())
                    ->with('category:id,name,slug')
                    ->latest()
                    ->limit(self::GRID_LIMIT - $featured->count())
                    ->get(),
            );
        }

        // Tab per kategori: terlaris dulu, lalu terbaru.
        $categoryProducts = [];
        foreach ($categories as $category) {
            $slug = $category['categorySlug'] ?? null;
            $id = $category['categoryId'] ?? null;

            if (! is_string($slug) || $id === null || isset($categoryProducts[$slug])) {
                continue;
            }

            $categoryProducts[$slug] = self::summaries(
                StorefrontProductQuery::sort(
                    Product::query()
                        ->where('is_active', true)
                        ->where('category_id', $id)
                        ->with('category:id,name,slug'),
                    'best',
                )->limit(self::GRID_LIMIT)->get(),
            );
        }

        return [
            'homeCategories' => $categories,
            'featured' => self::summaries($featured),
            'categoryProducts' => $categoryProducts,
            'brandLogos' => BrandLogo::query()
                ->where('is_active', true)
                ->ordered()
                ->limit(BrandLogo::MAX_LOGOS)
                ->get()
                ->map(static fn (BrandLogo $logo): array => BrandLogoResource::make($logo)->resolve())
                ->values()
                ->all(),
        ];
    }

    /**
     * @param  Collection<int, Product>  $products
     * @return list<array<string, mixed>>
     */
    private static function summaries(Collection $products): array
    {
        return $products
            ->map(static fn (Product $product): array => ProductSummaryResource::make($product)->resolve())
            ->values()
            ->all();
    }
}
