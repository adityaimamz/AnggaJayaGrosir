<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ProductHighlightBadgeTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, mixed> */
    private function payload(Product $product, array $extra = []): array
    {
        return [
            'category_id' => $product->category_id,
            'name' => $product->name,
            'slug' => $product->slug,
            'variant_types' => ['Ukuran'],
            'variants' => [['options' => ['Ukuran' => 'M'], 'price' => 59000, 'stock' => 5]],
            'retained_image_paths' => [],
            ...$extra,
        ];
    }

    public function test_update_without_field_keeps_existing_badge(): void
    {
        $product = Product::factory()->create(['highlight_badge' => 'TERLARIS']);

        $this->actingAs(User::factory()->create())
            ->put("/admin/products/{$product->id}", $this->payload($product))
            ->assertSessionHasNoErrors();

        $this->assertSame('TERLARIS', $product->refresh()->highlight_badge);
    }

    public function test_update_can_set_and_clear_badge(): void
    {
        $product = Product::factory()->create();
        $admin = User::factory()->create();

        $this->actingAs($admin)->put("/admin/products/{$product->id}", $this->payload($product, ['highlight_badge' => 'BARU']));
        $this->assertSame('BARU', $product->refresh()->highlight_badge);

        $this->actingAs($admin)->put("/admin/products/{$product->id}", $this->payload($product, ['highlight_badge' => '']));
        $this->assertNull($product->refresh()->highlight_badge);
    }

    public function test_rejects_unknown_badge(): void
    {
        $product = Product::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put("/admin/products/{$product->id}", $this->payload($product, ['highlight_badge' => 'PROMO']))
            ->assertSessionHasErrors('highlight_badge');
    }

    public function test_allowed_badges_are_terlaris_and_baru(): void
    {
        $this->assertSame(['TERLARIS', 'BARU'], Product::HIGHLIGHT_BADGES);
    }
}
