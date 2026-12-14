<?php

declare(strict_types=1);

namespace Tests\Feature\Revamp;

use App\Models\BrandLogo;
use App\Models\ShipmentProof;
use App\Models\Testimonial;
use App\Support\SiteSettings;
use Database\Seeders\DemoContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

final class DemoContentSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_fills_empty_content_once_and_marks_it_as_example(): void
    {
        Storage::fake('public');

        $this->seed(DemoContentSeeder::class);
        $this->seed(DemoContentSeeder::class);

        $this->assertSame(4, Testimonial::query()->count());
        $this->assertSame(6, BrandLogo::query()->count());
        $this->assertSame(2, ShipmentProof::query()->count());
        $this->assertStringStartsWith('[Contoh]', (string) Testimonial::query()->first()?->review);
        Storage::disk('public')->assertExists(BrandLogo::query()->first()->image_path);

        $stats = app(SiteSettings::class)->toProps()['hero']['stats'];
        $this->assertSame('10.000+', $stats[0]['value']);
        $this->assertStringContainsString('contoh', $stats[0]['label']);
    }

    public function test_seeder_keeps_values_admin_already_set(): void
    {
        Storage::fake('public');
        app(SiteSettings::class)->update('hero', ['stats' => [
            ['value' => '5.000+', 'label' => 'Lusin terjual'],
            ['value' => '', 'label' => 'Mitra reseller'],
            ['value' => '', 'label' => 'Kota tujuan kirim'],
        ]]);

        $this->seed(DemoContentSeeder::class);

        $this->assertSame('5.000+', app(SiteSettings::class)->toProps()['hero']['stats'][0]['value']);
    }
}
