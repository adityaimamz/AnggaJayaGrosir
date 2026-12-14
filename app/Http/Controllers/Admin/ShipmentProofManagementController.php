<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreShipmentProofRequest;
use App\Http\Requests\Admin\UpdateShipmentProofRequest;
use App\Http\Resources\ShipmentProofResource;
use App\Models\ShipmentProof;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;

final class ShipmentProofManagementController extends Controller
{
    public function __construct(
        private readonly ImageOptimizer $imageOptimizer,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/ShipmentProofs', [
            'shipmentProofs' => ShipmentProof::query()->ordered()->get()
                ->map(static fn (ShipmentProof $item): array => ShipmentProofResource::make($item)->resolve())
                ->values(),
        ]);
    }

    /** Unggah beberapa foto sekaligus; semua mendapat keterangan yang sama. */
    public function store(StoreShipmentProofRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $nextOrder = ((int) ShipmentProof::query()->max('sort_order')) + 1;
        $count = 0;

        foreach ($request->file('image_files', []) as $file) {
            if (! $file instanceof UploadedFile) {
                continue;
            }

            ShipmentProof::query()->create([
                'image_path' => $this->imageOptimizer->storeOptimized($file, $this->disk(), 'shipments'),
                'caption' => $validated['caption'] ?? null,
                'sort_order' => $nextOrder++,
                'is_active' => $request->boolean('is_active', true),
            ]);
            $count++;
        }

        return redirect()->route('admin.shipment-proofs.index')->with('success', "{$count} foto galeri berhasil ditambahkan.");
    }

    public function update(UpdateShipmentProofRequest $request, ShipmentProof $shipmentProof): RedirectResponse
    {
        $validated = $request->validated();

        $payload = [
            'caption' => $validated['caption'] ?? null,
            'sort_order' => (int) $validated['sort_order'],
            'is_active' => $request->boolean('is_active', true),
        ];

        if ($request->hasFile('image_file')) {
            $payload['image_path'] = $this->imageOptimizer->storeOptimized(
                $request->file('image_file'), $this->disk(), 'shipments', $shipmentProof->image_path,
            );
        }

        $shipmentProof->update($payload);

        return redirect()->route('admin.shipment-proofs.index')->with('success', 'Foto galeri berhasil diperbarui.');
    }

    public function destroy(ShipmentProof $shipmentProof): RedirectResponse
    {
        $this->imageOptimizer->deleteMany([$shipmentProof->image_path], $this->disk());
        $shipmentProof->delete();

        return redirect()->route('admin.shipment-proofs.index')->with('success', 'Foto galeri berhasil dihapus.');
    }

    private function disk(): string
    {
        return (string) config('media.disk', 'public');
    }
}
