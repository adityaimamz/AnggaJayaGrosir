<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\HomeCategoryFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Kategori utama yang ditampilkan di beranda (maks. 6 aktif dipakai). */
final class HomeCategory extends Model
{
    /** @use HasFactory<HomeCategoryFactory> */
    use HasFactory;

    protected $fillable = ['title', 'category_id', 'image_path', 'sort_order', 'is_active'];

    protected $casts = [
        'category_id' => 'integer',
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @param Builder<HomeCategory> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }
}
