<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\HomeCategory;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Atribut tambahan yang diisi oleh pemanggil (lihat HomeCategoryQuery):
 * `fallback_image` (path/URL foto produk terbaru) dan `product_count`.
 *
 * @mixin HomeCategory
 */
final class HomeCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $custom = MediaUrl::resolve($this->image_path);
        $fallback = $this->getAttribute('fallback_image');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'categoryId' => $this->category_id,
            'categorySlug' => $this->category?->slug,
            'categoryName' => $this->category?->name,
            'imageUrl' => $custom ?? (is_string($fallback) ? MediaUrl::resolve($fallback) : null),
            'hasCustomImage' => $custom !== null,
            'productCount' => (int) ($this->getAttribute('product_count') ?? 0),
            'sortOrder' => $this->sort_order,
            'isActive' => $this->is_active,
        ];
    }
}
