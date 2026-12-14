<?php

namespace Database\Factories;

use App\Models\ShipmentProof;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ShipmentProof> */
class ShipmentProofFactory extends Factory
{
    protected $model = ShipmentProof::class;

    public function definition(): array
    {
        return [
            'image_path' => 'shipments/'.$this->faker->uuid().'.webp',
            'caption' => $this->faker->sentence(4),
            'sort_order' => $this->faker->numberBetween(1, 50),
            'is_active' => true,
        ];
    }
}
