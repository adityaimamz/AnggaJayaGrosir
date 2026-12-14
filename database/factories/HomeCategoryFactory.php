<?php

namespace Database\Factories;

use App\Models\HomeCategory;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<HomeCategory> */
class HomeCategoryFactory extends Factory
{
    protected $model = HomeCategory::class;

    public function definition(): array
    {
        return [
            'title' => $this->faker->words(2, true),
            'category_id' => null,
            'image_path' => null,
            'sort_order' => $this->faker->numberBetween(1, 50),
            'is_active' => true,
        ];
    }
}
