<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class StorefrontPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_renders_only_active_products(): void
    {
        Product::factory()->count(3)->create();
        Product::factory()->create(['is_active' => false]);

        $this->get('/products')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/Catalog')
            ->where('products.total', 3)
            ->has('products.data', 3)
            ->has('filters', fn (Assert $filters) => $filters->hasAll(['search', 'category', 'brand', 'sort']))
        );
    }

    public function test_product_detail_includes_related_from_same_category(): void
    {
        $category = Category::factory()->create();
        $product = Product::factory()->create(['category_id' => $category->id]);
        Product::factory()->count(5)->create(['category_id' => $category->id]);
        Product::factory()->create(['category_id' => $category->id, 'is_active' => false]);
        Product::factory()->create();

        $this->get("/product/{$product->slug}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Store/Product')
            ->where('product.id', $product->id)
            ->has('related', 4)
            ->where('related.0.category.id', $category->id)
        );
    }

    public function test_inactive_product_shows_not_found_page_with_suggestions(): void
    {
        $category = Category::factory()->create();
        $old = Product::factory()->create(['category_id' => $category->id, 'is_active' => false, 'name' => 'CD VENNA 501']);
        $sibling = Product::factory()->create(['category_id' => $category->id, 'is_best_seller' => true]);
        Product::factory()->create();

        $this->get("/product/{$old->slug}")->assertNotFound()->assertInertia(fn (Assert $page) => $page
            ->component('Store/ProductNotFound')
            ->where('keyword', 'CD VENNA 501')
            ->has('suggestions', 1)
            ->where('suggestions.0.id', $sibling->id)
        );
    }

    public function test_unknown_product_slug_uses_slug_as_keyword(): void
    {
        Product::factory()->count(6)->create();

        $this->get('/product/venna-501')->assertNotFound()->assertInertia(fn (Assert $page) => $page
            ->component('Store/ProductNotFound')
            ->where('keyword', 'venna 501')
            ->has('suggestions', 4)
        );
    }

    public function test_unknown_route_renders_storefront_404_with_shared_props(): void
    {
        $this->get('/halaman-yang-tidak-ada')->assertNotFound()->assertInertia(fn (Assert $page) => $page
            ->component('Store/NotFound')
            ->has('site.contact.whatsappNumber')
            ->has('navCategories')
        );
    }

    public function test_json_404_is_not_rendered_as_page(): void
    {
        $this->getJson('/halaman-yang-tidak-ada')->assertNotFound()->assertJsonStructure(['message']);
    }
}
