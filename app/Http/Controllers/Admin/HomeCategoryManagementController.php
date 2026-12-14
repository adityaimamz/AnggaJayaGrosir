<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveHomeCategoryRequest;
use App\Models\Category;
use App\Models\HomeCategory;
use App\Queries\HomeCategoryQuery;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class HomeCategoryManagementController extends Controller
{
    public function __construct(
        private readonly ImageOptimizer $imageOptimizer,
    ) {}

    public function index(HomeCategoryQuery $query): Response
    {
        return Inertia::render('Admin/HomeCategories', [
            'homeCategories' => $query->forAdmin(),
            'categoryOptions' => Category::query()->orderBy('name')->get(['id', 'name', 'slug'])
                ->map(static fn (Category $category): array => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                ]),
            'landingLimit' => HomeCategoryQuery::LANDING_LIMIT,
        ]);
    }

    public function store(SaveHomeCategoryRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        HomeCategory::query()->create([
            'title' => $validated['title'],
            'category_id' => $validated['category_id'] ?? null,
            'image_path' => $request->hasFile('image_file')
                ? $this->imageOptimizer->storeOptimized($request->file('image_file'), $this->disk(), 'home-categories')
                : null,
            'sort_order' => $validated['sort_order'] ?? ((int) HomeCategory::query()->max('sort_order')) + 1,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->route('admin.home-categories.index')->with('success', 'Kategori utama berhasil ditambahkan.');
    }

    public function update(SaveHomeCategoryRequest $request, HomeCategory $homeCategory): RedirectResponse
    {
        $validated = $request->validated();

        $payload = [
            'title' => $validated['title'],
            'category_id' => $validated['category_id'] ?? null,
            'sort_order' => $validated['sort_order'] ?? $homeCategory->sort_order,
            'is_active' => $request->boolean('is_active', true),
        ];

        if ($request->hasFile('image_file')) {
            $payload['image_path'] = $this->imageOptimizer->storeOptimized(
                $request->file('image_file'), $this->disk(), 'home-categories', $homeCategory->image_path,
            );
        } elseif ($request->boolean('remove_image') && $homeCategory->image_path !== null) {
            $this->imageOptimizer->deleteMany([$homeCategory->image_path], $this->disk());
            $payload['image_path'] = null;
        }

        $homeCategory->update($payload);

        return redirect()->route('admin.home-categories.index')->with('success', 'Kategori utama berhasil diperbarui.');
    }

    public function destroy(HomeCategory $homeCategory): RedirectResponse
    {
        $this->imageOptimizer->deleteMany([$homeCategory->image_path], $this->disk());
        $homeCategory->delete();

        return redirect()->route('admin.home-categories.index')->with('success', 'Kategori utama berhasil dihapus.');
    }

    private function disk(): string
    {
        return (string) config('media.disk', 'public');
    }
}
