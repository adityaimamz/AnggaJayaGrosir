<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\ProductSummaryResource;
use App\Models\Product;
use App\Queries\StorefrontProductQuery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Hasil untuk panel "Cari produk" di header (tanpa kata kunci: produk terlaris). */
final class ProductSearchController extends Controller
{
    public const LIMIT = 8;

    public function __invoke(Request $request): JsonResponse
    {
        $term = mb_substr(trim((string) $request->query('q', '')), 0, 100);

        $query = StorefrontProductQuery::active();
        StorefrontProductQuery::search($query, $term);
        StorefrontProductQuery::sort($query, 'best');

        $products = $query->limit(self::LIMIT)->get();

        return response()->json([
            'data' => $products
                ->map(static fn (Product $product): array => ProductSummaryResource::make($product)->resolve())
                ->values()
                ->all(),
        ]);
    }
}
