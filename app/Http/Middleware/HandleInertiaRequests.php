<?php

namespace App\Http\Middleware;

use App\Models\HomeCategory;
use App\Queries\HomeCategoryQuery;
use App\Support\MediaUrl;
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

    /** Rute yang memakai tampilan admin (Tailwind); selain itu tampilan toko. */
    private const ADMIN_PATHS = ['admin', 'admin/*', 'dashboard', 'login', 'logout', 'profile', 'profile/*'];

    /**
     * Toko memakai root view `store` (CSS desain toko, tanpa Tailwind),
     * admin dan login memakai `app`.
     */
    public function rootView(Request $request): string
    {
        return self::isAdminRequest($request) ? 'app' : 'store';
    }

    public static function isAdminRequest(Request $request): bool
    {
        return $request->is(...self::ADMIN_PATHS);
    }

    /**
     * Versi aset ikut menyertakan root view: berpindah antara toko dan admin
     * lewat tautan Inertia memicu muat ulang penuh (409), sehingga bundel dan
     * CSS yang benar ikut dimuat.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request).':'.$this->rootView($request);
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
     * @return list<array{title: string, slug: string|null, imageUrl: string|null}>
     */
    public function navCategoriesForErrorPage(): array
    {
        return $this->navCategories();
    }

    /**
     * @return list<array{title: string, slug: string|null, imageUrl: string|null}>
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
                    // Hanya foto yang diunggah admin; tanpa foto, toko memakai ilustrasi bawaan.
                    'imageUrl' => MediaUrl::resolve($item->image_path),
                ])
                ->values()
                ->all();
        } catch (QueryException) {
            // Tabel belum dimigrasi: menu tetap tampil tanpa kategori.
            return [];
        }
    }
}
