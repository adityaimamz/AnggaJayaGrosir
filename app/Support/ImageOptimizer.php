<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

final class ImageOptimizer
{
    /**
     * Folder yang boleh dihapus otomatis. Path di luar daftar ini
     * (mis. aset legacy di folder public) tidak pernah disentuh.
     */
    public const MANAGED_DIRECTORIES = ['products', 'banners', 'home-categories', 'testimonials', 'shipments', 'site', 'brand-logos'];

    public function storeOptimized(
        UploadedFile $file,
        string $disk,
        string $directory = 'products',
        ?string $oldPath = null,
        bool $trimPadding = false,
    ): string {
        $filename = sprintf(
            '%s/%s.%s',
            trim($directory, '/'),
            bin2hex(random_bytes(16)),
            $this->supportsOptimization() ? 'webp' : strtolower($file->getClientOriginalExtension() ?: 'jpg'),
        );

        /** @var FilesystemAdapter $storage */
        $storage = Storage::disk($disk);

        if ($this->supportsOptimization()) {
            $encoded = $this->encodeOptimizedWebp($file->getRealPath(), $trimPadding);
            $storage->put($filename, $encoded, ['visibility' => 'public']);
        } else {
            $storage->putFileAs(trim($directory, '/'), $file, basename($filename), ['visibility' => 'public']);
        }

        if ($oldPath !== null && self::isManaged($oldPath)) {
            $storage->delete($oldPath);
        }

        return $filename;
    }

    public function deleteMany(array $paths, string $disk): void
    {
        /** @var FilesystemAdapter $storage */
        $storage = Storage::disk($disk);

        foreach ($paths as $path) {
            if (is_string($path) && self::isManaged($path)) {
                $storage->delete($path);
            }
        }
    }

    public function storeOptimizedFromPath(
        string $sourcePath,
        string $disk,
        string $targetPath,
        bool $trimPadding = false,
    ): string {
        /** @var FilesystemAdapter $storage */
        $storage = Storage::disk($disk);

        if ($this->supportsOptimization()) {
            $encoded = $this->encodeOptimizedWebp($sourcePath, $trimPadding);
            $storage->put($targetPath, $encoded, ['visibility' => 'public']);

            return $targetPath;
        }

        $extension = strtolower(pathinfo($sourcePath, PATHINFO_EXTENSION) ?: 'jpg');
        $fallbackPath = preg_replace('/\.webp$/i', '.'.$extension, $targetPath) ?: $targetPath;
        $storage->put($fallbackPath, (string) file_get_contents($sourcePath), ['visibility' => 'public']);

        return $fallbackPath;
    }

    private function encodeOptimizedWebp(string $sourcePath, bool $trimPadding): string
    {
        $manager = new ImageManager(new Driver);
        $input = $trimPadding ? ($this->trimSourceBytes($sourcePath) ?? $sourcePath) : $sourcePath;
        $image = $manager->read($input);

        $maxWidth = (int) config('media.images.max_width', 1600);
        if ($image->width() > $maxWidth) {
            $image->scale(width: $maxWidth);
        }

        $quality = (int) config('media.images.webp_quality', 78);

        return (string) $image->toWebp($quality);
    }

    /**
     * Pangkas margin transparan atau putih di sekeliling logo agar tampil seragam.
     */
    private function trimSourceBytes(string $sourcePath): ?string
    {
        $raw = @file_get_contents($sourcePath);
        if ($raw === false) {
            return null;
        }

        $gd = @imagecreatefromstring($raw);
        if (! $gd instanceof \GdImage) {
            return null;
        }

        $width = imagesx($gd);
        $height = imagesy($gd);
        if ($width <= 2 || $height <= 2) {
            imagedestroy($gd);

            return null;
        }

        $isBg = static function (\GdImage $img, int $x, int $y, bool $trimWhite): bool {
            $rgba = imagecolorat($img, $x, $y);
            $alpha = ($rgba >> 24) & 0x7F;
            if ($alpha >= 115) {
                return true;
            }
            if (! $trimWhite) {
                return false;
            }
            $r = ($rgba >> 16) & 0xFF;
            $g = ($rgba >> 8) & 0xFF;
            $b = $rgba & 0xFF;

            return $r >= 242 && $g >= 242 && $b >= 242;
        };

        $corners = [[0, 0], [$width - 1, 0], [0, $height - 1], [$width - 1, $height - 1]];
        $whiteCorners = 0;
        foreach ($corners as [$cx, $cy]) {
            if ($isBg($gd, $cx, $cy, true)) {
                $whiteCorners++;
            }
        }
        $trimWhite = $whiteCorners >= 3;

        $minX = $width;
        $minY = $height;
        $maxX = -1;
        $maxY = -1;

        for ($y = 0; $y < $height; $y++) {
            for ($x = 0; $x < $width; $x++) {
                if (! $isBg($gd, $x, $y, $trimWhite)) {
                    if ($x < $minX) {
                        $minX = $x;
                    }
                    if ($x > $maxX) {
                        $maxX = $x;
                    }
                    if ($y < $minY) {
                        $minY = $y;
                    }
                    if ($y > $maxY) {
                        $maxY = $y;
                    }
                }
            }
        }

        if ($maxX < $minX || $maxY < $minY) {
            imagedestroy($gd);

            return null;
        }

        $pad = 4;
        $cropX = max(0, $minX - $pad);
        $cropY = max(0, $minY - $pad);
        $cropW = min($width - $cropX, ($maxX - $minX + 1) + ($pad * 2));
        $cropH = min($height - $cropY, ($maxY - $minY + 1) + ($pad * 2));

        if ($cropW >= $width && $cropH >= $height) {
            imagedestroy($gd);

            return null;
        }

        $cropped = imagecrop($gd, ['x' => $cropX, 'y' => $cropY, 'width' => $cropW, 'height' => $cropH]);
        imagedestroy($gd);
        if (! $cropped instanceof \GdImage) {
            return null;
        }

        imagealphablending($cropped, false);
        imagesavealpha($cropped, true);
        ob_start();
        imagepng($cropped);
        $bytes = ob_get_clean();
        imagedestroy($cropped);

        return is_string($bytes) && $bytes !== '' ? $bytes : null;
    }

    public static function isManaged(string $path): bool
    {
        if (str_contains($path, '..')) {
            return false;
        }

        foreach (self::MANAGED_DIRECTORIES as $directory) {
            if (str_starts_with($path, $directory.'/')) {
                return true;
            }
        }

        return false;
    }

    private function supportsOptimization(): bool
    {
        return extension_loaded('gd');
    }
}
