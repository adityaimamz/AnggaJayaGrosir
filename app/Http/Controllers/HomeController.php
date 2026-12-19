<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Data\PaginatedData;
use App\Http\Resources\ProductSummaryResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\HomeCategory;
use App\Models\Product;
use App\Queries\StorefrontProductQuery;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Katalog /products: cari, filter kategori & merek (boleh lebih dari satu), urutkan. */
final class HomeController extends Controller
{
    public const PER_PAGE = 12;

    public function index(Request $request): Response
    {
        $search = mb_substr(trim((string) $request->query('search', '')), 0, 100);
        $categories = StorefrontProductQuery::list($request->query('category', ''));
        $brands = StorefrontProductQuery::list($request->query('brand', ''));
        $sort = StorefrontProductQuery::normalizeSort(trim((string) $request->query('sort', 'best')));

        $query = StorefrontProductQuery::active()
            ->when($categories !== [], static fn ($query) => $query->whereHas(
                'category',
                static fn ($category) => $category->whereIn('slug', $categories),
            ))
            ->when($brands !== [], static fn ($query) => $query->whereHas(
                'brand',
                static fn ($brand) => $brand->whereIn('kode', $brands),
            ));

        StorefrontProductQuery::search($query, $search);
        StorefrontProductQuery::sort($query, $sort);

        $products = $query->paginate(self::PER_PAGE)->withQueryString();

        $products->setCollection(
            $products->getCollection()->map(
                static fn (Product $product): array => ProductSummaryResource::make($product)->resolve(),
            ),
        );

        return Inertia::render('Store/Catalog', [
            'products' => PaginatedData::fromLengthAwarePaginator($products)->toArray(),
            'categories' => $this->categoryOptions(),
            'brands' => Brand::query()
                ->orderBy('kode')
                ->get(['id', 'kode', 'keterangan'])
                ->map(static fn (Brand $brand): array => [
                    'id' => $brand->id,
                    'kode' => $brand->kode,
                    'keterangan' => $brand->keterangan,
                ])
                ->values()
                ->all(),
            'filters' => [
                'search' => $search,
                'category' => $categories,
                'brand' => $brands,
                'sort' => $sort,
            ],
        ]);
    }

    /**
     * Kategori untuk filter. Kategori yang dipakai di "Kategori utama" beranda
     * tampil lebih dulu dengan judul pendeknya (mis. "CD Wanita"), sisanya urut nama.
     *
     * @return list<array{id: int, name: string, slug: string}>
     */
    private function categoryOptions(): array
    {
        try {
            $titles = HomeCategory::query()
                ->where('is_active', true)
                ->whereNotNull('category_id')
                ->ordered()
                ->pluck('title', 'category_id')
                ->all();
        } catch (QueryException) {
            $titles = [];
        }

        $order = array_flip(array_keys($titles));

        return Category::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug'])
            ->sortBy(static fn (Category $category): string => isset($order[$category->id])
                ? sprintf('0-%03d', $order[$category->id])
                : '1-'.mb_strtolower($category->name))
            ->map(static fn (Category $category): array => [
                'id' => $category->id,
                'name' => (string) ($titles[$category->id] ?? $category->name),
                'slug' => $category->slug,
            ])
            ->values()
            ->all();
    }
}
