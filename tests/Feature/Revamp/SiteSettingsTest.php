<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class SiteSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_default_settings_are_shared_with_every_page(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('site.announcement.enabled', true)
                ->where('site.hero.title', config('site.hero.title'))
                ->has('site.hero.stats', 3)
                ->where('site.contact.phoneDisplay', '0851-3384-2671')
                ->has('site.contact.branches', 2)
                ->where('site.hero.imageUrl', null)
                ->missing('site.hero.imagePath')
            );
    }

    public function test_guest_cannot_open_or_update_settings(): void
    {
        $this->get('/admin/site-settings')->assertRedirect('/login');
        $this->put('/admin/site-settings/footer', ['description' => 'x'])->assertRedirect('/login');
        $this->assertDatabaseCount('site_settings', 0);
    }

    public function test_admin_can_update_a_group_and_it_reaches_public_props(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/admin/site-settings/hero', [
                'eyebrow' => 'Baru',
                'title' => 'Judul dari CMS',
                'subtitle' => null,
                'stats' => [
                    ['value' => '12.000+', 'label' => 'Lusin terjual'],
                    ['value' => '300+', 'label' => 'Mitra'],
                    ['value' => '', 'label' => ''],
                ],
            ])
            ->assertRedirect(route('admin.site-settings.edit', ['tab' => 'hero']))
            ->assertSessionHas('success');

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.hero.title', 'Judul dari CMS')
            ->where('site.hero.stats.0.value', '12.000+')
            ->where('site.footer.description', config('site.footer.description'))
        );
    }

    public function test_unknown_keys_are_not_stored(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/admin/site-settings/footer', ['description' => 'Deskripsi', 'evil' => '<script>'])
            ->assertSessionHasNoErrors();

        $this->assertSame(['description' => 'Deskripsi'], SiteSetting::query()->where('key', 'footer')->value('value'));
    }

    public function test_contact_validation_rejects_bad_whatsapp_number(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/admin/site-settings/contact', [
                'whatsapp_number' => '0851 3384 2671',
                'branches' => [],
            ])
            ->assertSessionHasErrors('whatsapp_number');
    }

    public function test_unknown_group_returns_404(): void
    {
        $this->actingAs(User::factory()->create())
            ->put('/admin/site-settings/database', ['x' => 1])
            ->assertNotFound();
    }

    public function test_hero_image_upload_replaces_and_remove_deletes_file(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create();
        $base = ['title' => 'Judul', 'stats' => array_fill(0, 3, ['value' => '', 'label' => ''])];

        $this->actingAs($admin)->put('/admin/site-settings/hero', [
            ...$base, 'image_file' => UploadedFile::fake()->image('a.jpg', 1200, 800),
        ])->assertSessionHasNoErrors();
        $first = SiteSetting::query()->where('key', 'hero')->value('value')['image_path'];
        Storage::disk('public')->assertExists($first);
        $this->assertStringStartsWith('site/', $first);

        $this->actingAs($admin)->put('/admin/site-settings/hero', [
            ...$base, 'image_file' => UploadedFile::fake()->image('b.jpg', 1200, 800),
        ]);
        $second = SiteSetting::query()->where('key', 'hero')->value('value')['image_path'];
        Storage::disk('public')->assertMissing($first);
        Storage::disk('public')->assertExists($second);

        $this->actingAs($admin)->put('/admin/site-settings/hero', [...$base, 'remove_image' => true]);
        Storage::disk('public')->assertMissing($second);
        $this->assertNull(SiteSetting::query()->where('key', 'hero')->value('value')['image_path']);
    }

    public function test_admin_edit_page_receives_raw_settings(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/site-settings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/SiteSettings', false)
                ->where('settings.contact.phone_display', '0851-3384-2671')
                ->where('imageUrls.hero', null)
            );
    }
}
