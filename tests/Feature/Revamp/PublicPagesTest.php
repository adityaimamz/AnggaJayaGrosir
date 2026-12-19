<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Http\Controllers\LandingController;
use App\Models\Category;
use App\Models\HomeCategory;
use App\Models\Product;
use App\Models\ShipmentProof;
use App\Models\Testimonial;
use App\Queries\HomeCategoryQuery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_testimonial_page_lists_only_active_items_in_order(): void
    {
        Testimonial::factory()->create(['customer_name' => 'B', 'sort_order' => 2]);
        Testimonial::factory()->create(['customer_name' => 'A', 'sort_order' => 1]);
        Testimonial::factory()->create(['customer_name' => 'Hidden', 'is_active' => false]);
        ShipmentProof::factory()->count(2)->create();
        ShipmentProof::factory()->create(['is_active' => false]);

        $this->get('/testimoni')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/Testimonials', false)
            ->has('testimonials', 2)
            ->where('testimonials.0.customerName', 'A')
            ->has('shipmentProofs', 2)
            ->has('shipmentProofs.0', fn (Assert $proof) => $proof
                ->hasAll(['id', 'imageUrl', 'caption', 'sortOrder', 'isActive']))
        );
    }

    public function test_nav_categories_are_shared_with_every_page(): void
    {
        $bra = Category::factory()->create(['slug' => 'bra']);
        HomeCategory::factory()->create(['title' => 'Bra', 'category_id' => $bra->id, 'sort_order' => 2]);
        HomeCategory::factory()->create(['title' => 'Tanpa kategori', 'category_id' => null, 'sort_order' => 1]);
        HomeCategory::factory()->create(['title' => 'Nonaktif', 'is_active' => false]);

        $this->get('/tentang-kami')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->has('navCategories', 2)
            ->where('navCategories.0', ['title' => 'Tanpa kategori', 'slug' => null, 'imageUrl' => null])
            ->where('navCategories.1', ['title' => 'Bra', 'slug' => 'bra', 'imageUrl' => null])
        );
    }

    public function test_about_contact_and_checkout_pages_render(): void
    {
        $this->get('/tentang-kami')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/About', false)
            ->has('site.contact.branches', 2));
        $this->get('/hubungi-kami')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/Contact', false));
        $this->get('/checkout')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/Checkout', false));
    }

    public function test_landing_props_best_sellers_and_home_categories(): void
    {
        $category = Category::factory()->create(['slug' => 'bra']);
        Product::factory()->create(['category_id' => $category->id, 'image' => 'products/old.webp']);
        $newest = Product::factory()->create([
            'category_id' => $category->id, 'image' => 'products/new.webp',
            'is_best_seller' => true, 'highlight_badge' => 'TERLARIS', 'min_order' => '(1/2 LUSIN)',
        ]);
        Product::factory()->create(['category_id' => $category->id, 'is_best_seller' => true, 'is_active' => false]);

        HomeCategory::factory()->create(['title' => 'Bra', 'category_id' => $category->id, 'sort_order' => 1]);
        HomeCategory::factory()->count(6)->create();
        HomeCategory::factory()->create(['is_active' => false, 'sort_order' => 0]);

        $props = app(LandingController::class)->props(app(HomeCategoryQuery::class));

        $this->assertCount(6, $props['homeCategories']);
        $first = $props['homeCategories'][0];
        $this->assertSame('Bra', $first['title']);
        $this->assertSame('bra', $first['categorySlug']);
        $this->assertSame(2, $first['productCount']);
        $this->assertFalse($first['hasCustomImage']);
        $this->assertStringEndsWith('products/new.webp', (string) $first['imageUrl']);

        // Tab "Semua": terlaris dulu, dilengkapi produk aktif lain (maks. 6).
        $this->assertCount(2, $props['featured']);
        $this->assertSame($newest->id, $props['featured'][0]['id']);
        $this->assertSame('TERLARIS', $props['featured'][0]['highlightBadge']);
        $this->assertSame('½ Lusin', $props['featured'][0]['unitLabel']);

        // Tab per kategori: hanya produk aktif, terlaris dulu.
        $this->assertSame(['bra'], array_keys($props['categoryProducts']));
        $this->assertCount(2, $props['categoryProducts']['bra']);
        $this->assertSame($newest->id, $props['categoryProducts']['bra'][0]['id']);
    }

    public function test_catalog_search_escapes_like_wildcards(): void
    {
        if (DB::connection()->getDriverName() !== 'mysql') {
            $this->markTestSkipped('Escape LIKE dengan backslash adalah perilaku MySQL; jalankan dengan DB test MySQL.');
        }

        Product::factory()->create(['name' => 'KAOS 50% KATUN', 'slug' => 'kaos-50-katun']);
        Product::factory()->create(['name' => 'KAOS 500 KATUN', 'slug' => 'kaos-500-katun']);
        Product::factory()->create(['name' => 'SINGLET A_B', 'slug' => 'singlet-a-b']);
        Product::factory()->create(['name' => 'SINGLET AXB', 'slug' => 'singlet-axb']);

        $this->get('/products?search='.urlencode('50%'))->assertInertia(fn (Assert $page) => $page
            ->where('products.total', 1)
            ->where('products.data.0.name', 'KAOS 50% KATUN'));

        $this->get('/products?search='.urlencode('A_B'))->assertInertia(fn (Assert $page) => $page
            ->where('products.total', 1)
            ->where('products.data.0.name', 'SINGLET A_B'));
    }

    public function test_product_summary_exposes_new_fields(): void
    {
        Product::factory()->create(['min_order' => 'LUSIN', 'highlight_badge' => null]);

        $this->get('/products')->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.unitLabel', 'Lusin')
            ->where('products.data.0.highlightBadge', null));
    }
}
