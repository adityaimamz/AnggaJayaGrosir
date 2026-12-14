<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\ShipmentProof;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ShipmentProof */
final class ShipmentProofResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'imageUrl' => MediaUrl::resolve($this->image_path),
            'caption' => $this->caption,
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
