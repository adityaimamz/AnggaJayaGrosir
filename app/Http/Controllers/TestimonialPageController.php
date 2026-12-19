<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Resources\ShipmentProofResource;
use App\Http\Resources\TestimonialResource;
use App\Models\ShipmentProof;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

final class TestimonialPageController extends Controller
{
    public function __invoke(): Response
    {
        $testimonials = Testimonial::query()
            ->where('is_active', true)
            ->ordered()
            ->get()
            ->map(static fn (Testimonial $item): array => TestimonialResource::make($item)->resolve())
            ->values();

        $shipmentProofs = ShipmentProof::query()
            ->where('is_active', true)
            ->ordered()
            ->get()
            ->map(static fn (ShipmentProof $item): array => ShipmentProofResource::make($item)->resolve())
            ->values();

        return Inertia::render('Store/Testimonials', [
            'testimonials' => $testimonials,
            'shipmentProofs' => $shipmentProofs,
        ]);
    }
}
