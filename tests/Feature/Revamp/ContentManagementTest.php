<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\Category;
use App\Models\HomeCategory;
use App\Models\ShipmentProof;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class ContentManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->actingAs(User::factory()->create());
    }

    public function test_home_category_crud_with_image_lifecycle(): void
    {
        $category = Category::factory()->create();

        $this->post('/admin/home-categories', [
            'title' => 'CD Wanita',
            'category_id' => $category->id,
            'image_file' => UploadedFile::fake()->image('cd.jpg', 600, 600),
        ])->assertRedirect(route('admin.home-categories.index'));

        $item = HomeCategory::query()->sole();
        $this->assertSame(1, $item->sort_order);
        $this->assertStringStartsWith('home-categories/', $item->image_path);
        Storage::disk('public')->assertExists($item->image_path);

        $old = $item->image_path;
        $this->put("/admin/home-categories/{$item->id}", [
            'title' => 'CD Wanita Baru', 'category_id' => $category->id, 'remove_image' => true, 'is_active' => false,
        ])->assertSessionHasNoErrors();
        $item->refresh();
        $this->assertNull($item->image_path);
        $this->assertFalse($item->is_active);
        Storage::disk('public')->assertMissing($old);

        $this->delete("/admin/home-categories/{$item->id}")->assertRedirect();
        $this->assertDatabaseCount('home_categories', 0);
    }

    public function test_home_category_index_props(): void
    {
        HomeCategory::factory()->create(['title' => 'Bra', 'sort_order' => 2]);
        HomeCategory::factory()->create(['title' => 'Bayi', 'sort_order' => 1]);

        $this->get('/admin/home-categories')->assertInertia(fn (Assert $page) => $page
            ->component('Admin/HomeCategories', false)
            ->where('homeCategories.0.title', 'Bayi')
            ->where('landingLimit', 6)
            ->has('categoryOptions')
        );
    }

    public function test_home_category_rejects_unknown_category(): void
    {
        $this->post('/admin/home-categories', ['title' => 'X', 'category_id' => 999])
            ->assertSessionHasErrors('category_id');
    }

    public function test_testimonial_crud(): void
    {
        $this->post('/admin/testimonials', [
            'customer_name' => 'Bu Sari',
            'shop_name' => 'Toko Sari',
            'city_role' => 'Reseller, Serang',
            'review' => 'Barang sesuai pesanan.',
            'photo_file' => UploadedFile::fake()->image('p.jpg', 300, 300),
        ])->assertSessionHasNoErrors();

        $item = Testimonial::query()->sole();
        Storage::disk('public')->assertExists($item->photo_path);

        $this->put("/admin/testimonials/{$item->id}", [
            'customer_name' => 'Bu Sari', 'review' => 'Diubah', 'sort_order' => 5,
        ])->assertSessionHasNoErrors();
        $this->assertSame('Diubah', $item->refresh()->review);
        $this->assertSame(5, $item->sort_order);

        $path = $item->photo_path;
        $this->delete("/admin/testimonials/{$item->id}");
        Storage::disk('public')->assertMissing($path);
        $this->assertDatabaseCount('testimonials', 0);
    }

    public function test_testimonial_requires_name_and_review(): void
    {
        $this->post('/admin/testimonials', [])->assertSessionHasErrors(['customer_name', 'review']);
    }

    public function test_shipment_proofs_bulk_upload_update_and_delete(): void
    {
        $this->post('/admin/shipment-proofs', [
            'image_files' => [
                UploadedFile::fake()->image('1.jpg', 800, 600),
                UploadedFile::fake()->image('2.jpg', 800, 600),
            ],
            'caption' => 'Packing ke Makassar',
        ])->assertSessionHas('success', '2 foto galeri berhasil ditambahkan.');

        $this->assertSame([1, 2], ShipmentProof::query()->orderBy('id')->pluck('sort_order')->all());

        $proof = ShipmentProof::query()->first();
        $this->put("/admin/shipment-proofs/{$proof->id}", [
            'caption' => 'Kargo', 'sort_order' => 9, 'is_active' => false,
        ])->assertSessionHasNoErrors();
        $this->assertFalse($proof->refresh()->is_active);

        $path = $proof->image_path;
        $this->delete("/admin/shipment-proofs/{$proof->id}");
        Storage::disk('public')->assertMissing($path);
    }

    public function test_shipment_proof_rejects_non_images(): void
    {
        $this->post('/admin/shipment-proofs', [
            'image_files' => [UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')],
        ])->assertSessionHasErrors('image_files.0');
    }
}
