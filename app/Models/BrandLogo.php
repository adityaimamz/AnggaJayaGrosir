<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\BrandLogoFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Logo merek yang berjalan di beranda (permintaan pemilik: logo, bukan
 * tulisan; diunggah admin; maksimal MAX_LOGOS).
 */
final class BrandLogo extends Model
{
    /** @use HasFactory<BrandLogoFactory> */
    use HasFactory;

    public const MAX_LOGOS = 6;

    protected $fillable = ['name', 'image_path', 'sort_order', 'is_active'];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    /** @param Builder<BrandLogo> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }
}
