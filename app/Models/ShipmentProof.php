<?php

declare(strict_types=1);

namespace App\Models;

use Database\Factories\ShipmentProofFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/** Foto bukti packing & pengiriman kargo untuk galeri di halaman Testimoni. */
final class ShipmentProof extends Model
{
    /** @use HasFactory<ShipmentProofFactory> */
    use HasFactory;

    protected $fillable = ['image_path', 'caption', 'sort_order', 'is_active'];

    protected $casts = [
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    /** @param Builder<ShipmentProof> $query */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderByDesc('id');
    }
}
