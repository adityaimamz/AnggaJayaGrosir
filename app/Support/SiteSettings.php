<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\SiteSetting;
use Illuminate\Contracts\Cache\Repository as CacheRepository;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;

/**
 * Konten situs yang bisa diubah admin (pengumuman, hero, kontak, sosial,
 * footer, tentang kami). Default berasal dari config/site.php; nilai yang
 * disimpan di tabel `site_settings` menimpa default per kunci di dalam grup.
 */
final class SiteSettings
{
    public const GROUPS = ['announcement', 'hero', 'contact', 'social', 'footer', 'about'];

    /** Grup yang memiliki gambar opsional (kunci `image_path`). */
    public const IMAGE_GROUPS = ['hero', 'about'];

    private const CACHE_KEY = 'site_settings.v1';

    public function __construct(
        private readonly CacheRepository $cache,
    ) {}

    /**
     * @return array<string, array<string, mixed>>
     */
    public function all(): array
    {
        /** @var array<string, array<string, mixed>> */
        return $this->cache->rememberForever(self::CACHE_KEY, fn (): array => $this->load());
    }

    /**
     * @return array<string, mixed>
     */
    public function group(string $group): array
    {
        return $this->all()[$group] ?? [];
    }

    /**
     * @param  array<string, mixed>  $values
     */
    public function update(string $group, array $values): void
    {
        if (! in_array($group, self::GROUPS, true)) {
            throw new \InvalidArgumentException("Grup pengaturan tidak dikenal: {$group}");
        }

        SiteSetting::query()->updateOrCreate(
            ['key' => $group],
            ['value' => [...$this->group($group), ...$values]],
        );

        $this->flush();
    }

    public function flush(): void
    {
        $this->cache->forget(self::CACHE_KEY);
    }

    /**
     * Bentuk camelCase untuk props Inertia, dengan path gambar diubah ke URL.
     *
     * @return array<string, mixed>
     */
    public function toProps(): array
    {
        $settings = $this->all();

        foreach (self::IMAGE_GROUPS as $group) {
            $path = $settings[$group]['image_path'] ?? null;
            unset($settings[$group]['image_path']);
            $settings[$group]['image_url'] = MediaUrl::resolve(is_string($path) ? $path : null);
        }

        /** @var array<string, mixed> */
        return self::camelKeys($settings);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function load(): array
    {
        /** @var array<string, array<string, mixed>> $defaults */
        $defaults = (array) config('site', []);

        try {
            $stored = SiteSetting::query()
                ->whereIn('key', self::GROUPS)
                ->pluck('value', 'key')
                ->all();
        } catch (QueryException) {
            // Tabel belum dimigrasi: tetap tampilkan default agar situs tidak error.
            $stored = [];
        }

        $merged = [];
        foreach (self::GROUPS as $group) {
            $base = is_array($defaults[$group] ?? null) ? $defaults[$group] : [];
            $override = is_array($stored[$group] ?? null) ? $stored[$group] : [];
            $merged[$group] = array_replace($base, array_intersect_key($override, $base));
        }

        return $merged;
    }

    private static function camelKeys(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }

        $result = [];
        foreach ($value as $key => $item) {
            $result[is_string($key) ? Str::camel($key) : $key] = self::camelKeys($item);
        }

        return $result;
    }
}
