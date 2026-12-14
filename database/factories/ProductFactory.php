<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = Str::upper($this->faker->unique()->words(3, true));
        $price = $this->faker->numberBetween(50, 300) * 1000;

        return [
            'category_id' => Category::factory(),
            'brand_id' => null,
            'name' => $name,
            'slug' => Str::slug($name).'-'.$this->faker->unique()->numberBetween(1, 99999),
            'min_price' => $price,
            'image' => null,
            'images' => [],
            'variant_types' => ['Ukuran'],
            'variants' => [
                ['options' => ['Ukuran' => 'M'], 'price' => $price, 'stock' => 10],
                ['options' => ['Ukuran' => 'L'], 'price' => $price + 3000, 'stock' => 10],
            ],
            'min_order' => 'LUSIN',
            'min_order_qty' => 1,
            'badge' => null,
            'highlight_badge' => null,
            'is_new' => false,
            'is_best_seller' => false,
            'is_active' => true,
        ];
    }
}
