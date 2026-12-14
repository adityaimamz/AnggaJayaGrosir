<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveTestimonialRequest;
use App\Http\Resources\TestimonialResource;
use App\Models\Testimonial;
use App\Support\ImageOptimizer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class TestimonialManagementController extends Controller
{
    public function __construct(
        private readonly ImageOptimizer $imageOptimizer,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Testimonials', [
            'testimonials' => Testimonial::query()->ordered()->get()
                ->map(static fn (Testimonial $item): array => TestimonialResource::make($item)->resolve())
                ->values(),
        ]);
    }

    public function store(SaveTestimonialRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Testimonial::query()->create([
            ...$this->fields($validated),
            'photo_path' => $request->hasFile('photo_file')
                ? $this->imageOptimizer->storeOptimized($request->file('photo_file'), $this->disk(), 'testimonials')
                : null,
            'sort_order' => $validated['sort_order'] ?? ((int) Testimonial::query()->max('sort_order')) + 1,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimoni berhasil ditambahkan.');
    }

    public function update(SaveTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $validated = $request->validated();

        $payload = [
            ...$this->fields($validated),
            'sort_order' => $validated['sort_order'] ?? $testimonial->sort_order,
            'is_active' => $request->boolean('is_active', true),
        ];

        if ($request->hasFile('photo_file')) {
            $payload['photo_path'] = $this->imageOptimizer->storeOptimized(
                $request->file('photo_file'), $this->disk(), 'testimonials', $testimonial->photo_path,
            );
        } elseif ($request->boolean('remove_photo') && $testimonial->photo_path !== null) {
            $this->imageOptimizer->deleteMany([$testimonial->photo_path], $this->disk());
            $payload['photo_path'] = null;
        }

        $testimonial->update($payload);

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimoni berhasil diperbarui.');
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $this->imageOptimizer->deleteMany([$testimonial->photo_path], $this->disk());
        $testimonial->delete();

        return redirect()->route('admin.testimonials.index')->with('success', 'Testimoni berhasil dihapus.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function fields(array $validated): array
    {
        return [
            'customer_name' => $validated['customer_name'],
            'shop_name' => $validated['shop_name'] ?? null,
            'city_role' => $validated['city_role'] ?? null,
            'review' => $validated['review'],
        ];
    }

    private function disk(): string
    {
        return (string) config('media.disk', 'public');
    }
}
