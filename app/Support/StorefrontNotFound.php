<?php

declare(strict_types=1);

namespace App\Support;

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Resources\ProductSummaryResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Halaman 404 toko (Inertia) dan halaman "artikel tidak ditemukan" untuk
 * tautan produk yang mati atau produk yang dinonaktifkan.
 */
final class StorefrontNotFound
{
    public const SUGGESTION_LIMIT = 4;

    /** 404 umum. Dipanggil dari handler exception (bootstrap/app.php). */
    public function page(Request $request): Response
    {
        $this->useStorefrontView($request);
        $this->shareStorefrontProps();

        return Inertia::render('Store/NotFound')
            ->toResponse($request)
            ->setStatusCode(404);
    }

    /** /product/{slug} yang tidak aktif atau tidak ada. */
    public function product(Request $request, string $slug): Response
    {
        $inactive = Product::query()->where('slug', $slug)->first(['id', 'name', 'category_id']);

        // Kata kunci cari dari nama produk lama, atau dari slug ("venna-501" -> "venna 501").
        $keyword = $inactive?->name ?? Str::of($slug)->replace(['-', '_'], ' ')->squish()->limit(60, '')->toString();

        $suggestions = Product::query()
            ->where('is_active', true)
            ->when($inactive?->category_id, static fn ($query, $categoryId) => $query->where('category_id', $categoryId))
            ->with('category:id,name,slug')
            ->orderByDesc('is_best_seller')
            ->latest()
            ->limit(self::SUGGESTION_LIMIT)
            ->get();

        // Kategori produk lama kosong: pakai terlaris umum.
        if ($suggestions->isEmpty() && $inactive?->category_id !== null) {
            $suggestions = Product::query()
                ->where('is_active', true)
                ->with('category:id,name,slug')
                ->orderByDesc('is_best_seller')
                ->latest()
                ->limit(self::SUGGESTION_LIMIT)
                ->get();
        }

        $this->useStorefrontView($request);

        return Inertia::render('Store/ProductNotFound', [
            'keyword' => $keyword,
            'suggestions' => $suggestions
                ->map(static fn (Product $product): array => ProductSummaryResource::make($product)->resolve())
                ->values()
                ->all(),
        ])->toResponse($request)->setStatusCode(404);
    }

    /** Halaman galat toko memakai root view dan versi aset toko. */
    private function useStorefrontView(Request $request): void
    {
        $middleware = app(HandleInertiaRequests::class);

        Inertia::setRootView($middleware->rootView($request));
        Inertia::version(static fn (): ?string => $middleware->version($request));
    }

    /**
     * Rute yang tidak cocok tidak melewati middleware web, jadi props bersama
     * (site, navCategories) dibagikan manual di sini.
     */
    private function shareStorefrontProps(): void
    {
        $middleware = app(HandleInertiaRequests::class);

        Inertia::share([
            'auth' => ['user' => null],
            'flash' => ['success' => null, 'error' => null],
            'site' => fn (): array => app(SiteSettings::class)->toProps(),
            'navCategories' => fn (): array => $middleware->navCategoriesForErrorPage(),
        ]);
    }
}
