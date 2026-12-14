<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\Category;
use App\Models\HomeCategory;
use Database\Seeders\HomeCategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class HomeCategorySeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeds_six_items_linked_by_slug_and_is_idempotent(): void
    {
        $bra = Category::factory()->create(['slug' => 'bra']);

        $this->seed(HomeCategorySeeder::class);
        HomeCategory::query()->where('title', 'Bra')->update(['sort_order' => 42]);
        $this->seed(HomeCategorySeeder::class);

        $this->assertDatabaseCount('home_categories', 6);
        $item = HomeCategory::query()->where('title', 'Bra')->sole();
        $this->assertSame($bra->id, $item->category_id);
        $this->assertSame(42, $item->sort_order, 'Seeder tidak boleh menimpa urutan yang diubah admin.');
        $this->assertNull(HomeCategory::query()->where('title', 'Handuk')->value('category_id'));
    }
}
