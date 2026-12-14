<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\BrandLogoResource;
use App\Http\Resources\ProductSummaryResource;
use App\Models\BrandLogo;
use App\Models\Product;
use App\Queries\HomeCategoryQuery;
use Inertia\Inertia;
use Inertia\Response;

/** Beranda (route "/"). Katalog lengkap ada di /products (HomeController). */
final class LandingController extends Controller
{
    /** Maksimal produk best seller yang dikirim; tab kategori difilter di klien. */
    public const BEST_SELLER_LIMIT = 36;

    public function __invoke(HomeCategoryQuery $homeCategories): Response
    {
        return Inertia::render('Home', $this->props($homeCategories));
    }

    /**
     * @return array{homeCategories: list<array<string, mixed>>, bestSellers: list<array<string, mixed>>, brandLogos: list<array<string, mixed>>}
     */
    public function props(HomeCategoryQuery $homeCategories): array
    {
        $bestSellers = Product::query()
            ->where('is_active', true)
            ->where('is_best_seller', true)
            ->with('category:id,name,slug')
            ->latest('updated_at')
            ->limit(self::BEST_SELLER_LIMIT)
            ->get()
            ->map(static fn (Product $product): array => ProductSummaryResource::make($product)->resolve())
            ->values()
            ->all();

        return [
            'homeCategories' => $homeCategories->forLanding(),
            'bestSellers' => $bestSellers,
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
}
