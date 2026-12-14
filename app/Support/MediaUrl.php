<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;

final class MediaUrl
{
    /**
     * Ubah path di disk media menjadi URL publik. URL absolut dan path
     * yang diawali "/" (aset di folder public) dikembalikan apa adanya.
     */
    public static function resolve(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        /** @var FilesystemAdapter $storage */
        $storage = Storage::disk((string) config('media.disk', 'public'));

        return $storage->url($path);
    }
}
