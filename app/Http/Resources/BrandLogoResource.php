<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\BrandLogo;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin BrandLogo */
final class BrandLogoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'imageUrl' => MediaUrl::resolve($this->image_path),
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
