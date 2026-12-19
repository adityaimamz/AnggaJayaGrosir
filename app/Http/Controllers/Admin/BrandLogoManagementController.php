<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveBrandLogoRequest;
use App\Http\Resources\BrandLogoResource;
use App\Models\BrandLogo;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class BrandLogoManagementController extends Controller
{
    public function __construct(
        private readonly ImageOptimizer $imageOptimizer,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/BrandLogos', [
            'brandLogos' => BrandLogo::query()->ordered()->get()
                ->map(static fn (BrandLogo $item): array => BrandLogoResource::make($item)->resolve())
                ->values(),
            'maxLogos' => BrandLogo::MAX_LOGOS,
        ]);
    }

    public function store(SaveBrandLogoRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        BrandLogo::query()->create([
            'name' => $validated['name'],
            'image_path' => $this->imageOptimizer->storeOptimized($request->file('image_file'), $this->disk(), 'brand-logos', trimPadding: true),
            'sort_order' => $validated['sort_order'] ?? ((int) BrandLogo::query()->max('sort_order')) + 1,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->route('admin.brand-logos.index')->with('success', 'Logo merek berhasil ditambahkan.');
    }

    public function update(SaveBrandLogoRequest $request, BrandLogo $brandLogo): RedirectResponse
    {
        $validated = $request->validated();
        $payload = [
            'name' => $validated['name'],
            'sort_order' => (int) ($validated['sort_order'] ?? $brandLogo->sort_order),
            'is_active' => $request->boolean('is_active', true),
        ];

        if ($request->hasFile('image_file')) {
            $payload['image_path'] = $this->imageOptimizer->storeOptimized(
                $request->file('image_file'), $this->disk(), 'brand-logos', $brandLogo->image_path, trimPadding: true,
            );
        }

        $brandLogo->update($payload);

        return redirect()->route('admin.brand-logos.index')->with('success', 'Logo merek berhasil diperbarui.');
    }

    public function destroy(BrandLogo $brandLogo): RedirectResponse
    {
        $this->imageOptimizer->deleteMany([$brandLogo->image_path], $this->disk());
        $brandLogo->delete();

        return redirect()->route('admin.brand-logos.index')->with('success', 'Logo merek berhasil dihapus.');
    }

    private function disk(): string
    {
        return (string) config('media.disk', 'public');
    }
}
