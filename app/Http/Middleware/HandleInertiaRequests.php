<?php

namespace App\Http\Middleware;

use App\Models\HomeCategory;
use App\Queries\HomeCategoryQuery;
use App\Support\SiteSettings;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => fn (): ?string => $request->session()->get('success'),
                'error' => fn (): ?string => $request->session()->get('error'),
            ],
            // Konten CMS (pengumuman, hero, kontak, sosial, footer, tentang kami).
            'site' => fn (): array => app(SiteSettings::class)->toProps(),
            // Kategori utama untuk menu dan footer: [{ title, slug }].
            'navCategories' => fn (): array => $this->navCategories(),
        ];
    }

    /**
     * Dipakai halaman 404 untuk rute yang tidak melewati middleware ini.
     *
     * @return list<array{title: string, slug: string|null}>
     */
    public function navCategoriesForErrorPage(): array
    {
        return $this->navCategories();
    }

    /**
     * @return list<array{title: string, slug: string|null}>
     */
    private function navCategories(): array
    {
        try {
            return HomeCategory::query()
                ->where('is_active', true)
                ->ordered()
                ->with('category:id,slug')
                ->limit(HomeCategoryQuery::LANDING_LIMIT)
                ->get()
                ->map(static fn (HomeCategory $item): array => [
                    'title' => $item->title,
                    'slug' => $item->category?->slug,
                ])
                ->values()
                ->all();
        } catch (QueryException) {
            // Tabel belum dimigrasi: menu tetap tampil tanpa kategori.
            return [];
        }
    }
}
