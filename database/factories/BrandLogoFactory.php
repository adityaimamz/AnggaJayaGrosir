<?php

namespace Database\Factories;

use App\Models\BrandLogo;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<BrandLogo> */
class BrandLogoFactory extends Factory
{
    protected $model = BrandLogo::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->unique()->company(),
            'image_path' => 'brand-logos/'.$this->faker->uuid().'.webp',
            'sort_order' => $this->faker->numberBetween(1, 50),
            'is_active' => true,
        ];
    }
}
