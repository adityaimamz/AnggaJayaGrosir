<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Testimonial;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Testimonial */
final class TestimonialResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'customerName' => $this->customer_name,
            'shopName' => $this->shop_name,
            'cityRole' => $this->city_role,
            'review' => $this->review,
            'photoUrl' => MediaUrl::resolve($this->photo_path),
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
