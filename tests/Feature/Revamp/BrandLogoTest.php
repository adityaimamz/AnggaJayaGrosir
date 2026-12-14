<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\BrandLogo;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class BrandLogoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    public function test_admin_can_create_update_and_delete_logo(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post('/admin/brand-logos', [
            'name' => 'Rider',
            'image_file' => UploadedFile::fake()->image('rider.jpg', 400, 200),
        ])->assertRedirect(route('admin.brand-logos.index'));

        $logo = BrandLogo::query()->sole();
        $this->assertSame(1, $logo->sort_order);
        $this->assertStringStartsWith('brand-logos/', $logo->image_path);
        Storage::disk('public')->assertExists($logo->image_path);

        $oldPath = $logo->image_path;
        $this->put("/admin/brand-logos/{$logo->id}", [
            'name' => 'Rider Official',
            'sort_order' => 3,
            'image_file' => UploadedFile::fake()->image('rider2.png', 400, 200),
        ])->assertRedirect();

        $logo->refresh();
        $this->assertSame('Rider Official', $logo->name);
        Storage::disk('public')->assertMissing($oldPath);

        $this->delete("/admin/brand-logos/{$logo->id}")->assertRedirect();
        $this->assertDatabaseCount('brand_logos', 0);
        Storage::disk('public')->assertMissing($logo->image_path);
    }

    public function test_store_rejects_seventh_logo(): void
    {
        $this->actingAs(User::factory()->create());
        BrandLogo::factory()->count(BrandLogo::MAX_LOGOS)->create();

        $this->post('/admin/brand-logos', [
            'name' => 'Lidily',
            'image_file' => UploadedFile::fake()->image('l.jpg'),
        ])->assertSessionHasErrors('image_file');

        $this->assertDatabaseCount('brand_logos', BrandLogo::MAX_LOGOS);
    }

    public function test_guest_cannot_manage_logos(): void
    {
        $this->get('/admin/brand-logos')->assertRedirect('/login');
    }

    public function test_landing_shares_active_logos_in_order(): void
    {
        BrandLogo::factory()->create(['name' => 'B', 'sort_order' => 2]);
        BrandLogo::factory()->create(['name' => 'A', 'sort_order' => 1]);
        BrandLogo::factory()->create(['name' => 'Off', 'is_active' => false]);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Home', false)
            ->has('brandLogos', 2)
            ->where('brandLogos.0.name', 'A')
            ->has('brandLogos.0', fn (Assert $logo) => $logo->hasAll(['id', 'name', 'imageUrl', 'sortOrder', 'isActive']))
        );
    }

    public function test_kontak_redirects_to_about(): void
    {
        $this->get('/kontak')->assertRedirect('/tentang-kami#hubungi');
    }
}
