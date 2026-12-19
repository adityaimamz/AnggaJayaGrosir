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
            ->component('Store/Home', false)
            ->has('brandLogos', 2)
            ->where('brandLogos.0.name', 'A')
            ->has('brandLogos.0', fn (Assert $logo) => $logo->hasAll(['id', 'name', 'imageUrl', 'sortOrder', 'isActive']))
        );
    }

    public function test_kontak_redirects_to_contact_page(): void
    {
        $this->get('/kontak')->assertRedirect('/hubungi-kami');
    }

    public function test_upload_auto_crops_white_padding_around_logo(): void
    {
        if (! extension_loaded('gd')) {
            $this->markTestSkipped('GD extension required.');
        }

        $this->actingAs(User::factory()->create());

        $canvas = imagecreatetruecolor(400, 400);
        $white = imagecolorallocate($canvas, 255, 255, 255);
        $red = imagecolorallocate($canvas, 220, 30, 30);
        imagefill($canvas, 0, 0, $white);
        imagefilledrectangle($canvas, 100, 170, 299, 229, $red);

        $tmp = tempnam(sys_get_temp_dir(), 'logo_').'.png';
        imagepng($canvas, $tmp);
        imagedestroy($canvas);

        $file = new UploadedFile($tmp, 'padded.png', 'image/png', null, true);

        $this->post('/admin/brand-logos', [
            'name' => 'Sorex',
            'image_file' => $file,
        ])->assertRedirect(route('admin.brand-logos.index'));

        $logo = BrandLogo::query()->sole();
        $saved = Storage::disk('public')->get($logo->image_path);
        $info = getimagesizefromstring($saved);

        $this->assertNotFalse($info);
        $this->assertLessThan(250, $info[0]);
        $this->assertLessThan(100, $info[1]);
    }
}
