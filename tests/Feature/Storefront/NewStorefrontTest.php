<?php

declare(strict_types=1);

namespace Tests\Feature\Storefront;

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Brand;
use App\Models\Category;
use App\Models\HomeCategory;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Tampilan toko baru (desain pine): katalog, cari cepat, root view, salinan teks. */
final class NewStorefrontTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_filters_by_several_categories_and_brands(): void
    {
        $bra = Category::factory()->create(['slug' => 'bra']);
        $bayi = Category::factory()->create(['slug' => 'produk-bayi']);
        $handuk = Category::factory()->create(['slug' => 'handuk']);
        $venna = Brand::query()->create(['kode' => 'VENNA', 'keterangan' => 'Venna']);
        $rider = Brand::query()->create(['kode' => 'RIDER', 'keterangan' => 'Rider']);

        Product::factory()->create(['category_id' => $bra->id, 'brand_id' => $venna->id]);
        Product::factory()->create(['category_id' => $bayi->id, 'brand_id' => $rider->id]);
        Product::factory()->create(['category_id' => $handuk->id, 'brand_id' => $venna->id]);

        $this->get('/products?category=bra,produk-bayi')->assertInertia(fn (Assert $page) => $page
            ->component('Store/Catalog', false)
            ->where('products.total', 2)
            ->where('filters.category', ['bra', 'produk-bayi'])
            ->where('filters.brand', []));

        $this->get('/products?brand=VENNA')->assertInertia(fn (Assert $page) => $page
            ->where('products.total', 2)
            ->where('filters.brand', ['VENNA']));

        $this->get('/products?category=bra,produk-bayi&brand=RIDER')->assertInertia(fn (Assert $page) => $page
            ->where('products.total', 1));
    }

    public function test_catalog_sorts_by_price_and_best_seller_first(): void
    {
        $cheap = Product::factory()->create(['min_price' => 50_000, 'is_best_seller' => false, 'is_new' => false]);
        $pricey = Product::factory()->create(['min_price' => 90_000, 'is_best_seller' => false, 'is_new' => true]);
        $best = Product::factory()->create(['min_price' => 70_000, 'is_best_seller' => true, 'is_new' => false]);

        $ids = fn (string $query): array => $this->get('/products'.$query)
            ->viewData('page')['props']['products']['data'];

        $this->assertSame([$best->id], array_slice(array_column($ids(''), 'id'), 0, 1));
        $this->assertSame([$pricey->id], array_slice(array_column($ids('?sort=newest'), 'id'), 0, 1));
        $this->assertSame([$cheap->id, $best->id, $pricey->id], array_column($ids('?sort=low'), 'id'));
        $this->assertSame([$pricey->id, $best->id, $cheap->id], array_column($ids('?sort=high'), 'id'));

        $this->get('/products?sort=newest')->assertInertia(fn (Assert $page) => $page->where('filters.sort', 'newest'));
        // Nilai lama dari tautan A2 tetap jatuh kembali ke "best".
        $this->get('/products?sort=best_seller')->assertInertia(fn (Assert $page) => $page->where('filters.sort', 'best'));
    }

    public function test_catalog_pages_by_twelve(): void
    {
        Product::factory()->count(13)->create();

        $this->get('/products')->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 12)
            ->where('products.lastPage', 2));
    }

    public function test_catalog_lists_home_categories_first_with_short_titles(): void
    {
        $zebra = Category::factory()->create(['name' => 'Aaa Kategori Lain', 'slug' => 'lain']);
        $bra = Category::factory()->create(['name' => 'Bra Wanita', 'slug' => 'bra']);
        HomeCategory::factory()->create(['title' => 'Bra', 'category_id' => $bra->id, 'sort_order' => 1]);

        $this->get('/products')->assertInertia(fn (Assert $page) => $page
            ->where('categories.0', ['id' => $bra->id, 'name' => 'Bra', 'slug' => 'bra'])
            ->where('categories.1.slug', $zebra->slug));
    }

    public function test_quick_search_returns_active_matches_as_json(): void
    {
        $brand = Brand::query()->create(['kode' => 'SOREX', 'keterangan' => 'Sorex']);
        Product::factory()->create(['name' => 'Celana Dalam Katun', 'brand_id' => $brand->id]);
        Product::factory()->create(['name' => 'Celana Dalam Renda']);
        Product::factory()->create(['name' => 'Celana Katun Lama', 'is_active' => false]);

        $this->getJson('/cari?q=celana katun')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Celana Dalam Katun');

        // Merek ikut dicari.
        $this->getJson('/cari?q=sorex')->assertJsonCount(1, 'data');

        // Tanpa kata kunci: produk aktif (maks. 8).
        Product::factory()->count(9)->create();
        $this->getJson('/cari')->assertJsonCount(8, 'data');
    }

    public function test_storefront_and_admin_use_separate_root_views_and_versions(): void
    {
        $this->get('/')->assertViewIs('store');
        $this->get('/login')->assertViewIs('app');
        $this->actingAs(User::factory()->create())->get('/admin/site-settings')->assertViewIs('app');

        $middleware = app(HandleInertiaRequests::class);
        $this->assertNotSame(
            $middleware->version(Request::create('/products')),
            $middleware->version(Request::create('/admin/products')),
        );
    }

    public function test_unknown_page_uses_store_view(): void
    {
        $this->get('/halaman-yang-tidak-ada')->assertNotFound()->assertViewIs('store');
    }

    public function test_old_cart_and_wishlist_links_open_panels(): void
    {
        $this->get('/cart')->assertRedirect('/?panel=keranjang');
        $this->get('/wishlist')->assertRedirect('/?panel=favorit');
    }

    public function test_hero_accent_is_editable_and_shared(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/admin/site-settings/hero', [
                'title' => 'Grosir pakaian dalam',
                'accent' => 'warung & reseller',
                'stats' => array_fill(0, 3, ['value' => '', 'label' => '']),
            ])
            ->assertSessionHasNoErrors();

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.hero.accent', 'warung & reseller'));
    }

    public function test_copy_migration_only_replaces_untouched_old_defaults(): void
    {
        SiteSetting::query()->create(['key' => 'hero', 'value' => [
            'title' => 'Pemasok pakaian dalam untuk toko dan reseller.',
            'subtitle' => 'Teks yang sudah diubah admin.',
            'stats' => [['value' => '120+', 'label' => 'Kota tujuan kirim']],
        ]]);
        SiteSetting::query()->create(['key' => 'contact', 'value' => [
            'branches' => [['name' => 'Toko Angga Jaya 1', 'address' => 'A', 'maps_url' => null]],
        ]]);

        $migration = require database_path('migrations/2026_12_15_100000_update_site_copy_for_new_storefront.php');
        $migration->up();

        $hero = SiteSetting::query()->where('key', 'hero')->value('value');
        $this->assertSame('Grosir pakaian dalam', $hero['title']);
        $this->assertSame('Teks yang sudah diubah admin.', $hero['subtitle']);
        $this->assertSame('Kota tujuan', $hero['stats'][0]['label']);
        $this->assertSame('Toko Jatiuwung', SiteSetting::query()->where('key', 'contact')->value('value')['branches'][0]['name']);

        $migration->down();
        $this->assertSame(
            'Pemasok pakaian dalam untuk toko dan reseller.',
            SiteSetting::query()->where('key', 'hero')->value('value')['title'],
        );
        app(SiteSettings::class)->flush();
    }
}
