<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\ProductDetailResource;
use App\Http\Resources\ProductSummaryResource;
use App\Models\Product;
use App\Support\StorefrontNotFound;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

final class ProductController extends Controller
{
    public const RELATED_LIMIT = 4;

    public function show(Request $request, string $slug, StorefrontNotFound $notFound): Response|SymfonyResponse
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'brand:id,kode,keterangan'])
            ->first();

        if ($product === null) {
            return $notFound->product($request, $slug);
        }

        // "Dari rak yang sama": artikel aktif lain di kategori yang sama, terlaris dulu.
        $related = Product::query()
            ->where('is_active', true)
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->getKey())
            ->with('category:id,name,slug')
            ->orderByDesc('is_best_seller')
            ->latest()
            ->limit(self::RELATED_LIMIT)
            ->get()
            ->map(static fn (Product $item): array => ProductSummaryResource::make($item)->resolve())
            ->values()
            ->all();

        return Inertia::render('ProductDetail', [
            'product' => ProductDetailResource::make($product)->resolve(),
            'related' => $related,
        ]);
    }
}
