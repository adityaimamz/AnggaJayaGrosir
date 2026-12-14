<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Models\Product;
use App\Support\ImageOptimizer;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class RevampHelpersTest extends TestCase
{
    /** @return array<string, array{0: ?string, 1: string}> */
    public static function units(): array
    {
        return [
            'lusin caps' => ['LUSIN', 'Lusin'],
            'lusin lower' => ['lusin', 'Lusin'],
            'half fraction' => ['(1/2 LUSIN)', '½ Lusin'],
            'half symbol' => ['(½ lusin)', '½ Lusin'],
            'pack' => ['pack', 'Pack'],
            'pcs' => ['PCS', 'Pcs'],
            'kodi' => ['Kodi', 'Kodi'],
            'empty' => [null, 'Lusin'],
        ];
    }

    #[DataProvider('units')]
    public function test_unit_label_normalisation(?string $minOrder, string $expected): void
    {
        $product = new Product(['min_order' => $minOrder]);

        $this->assertSame($expected, $product->unit_label);
    }

    public function test_image_optimizer_only_manages_known_directories(): void
    {
        $this->assertTrue(ImageOptimizer::isManaged('products/a.webp'));
        $this->assertTrue(ImageOptimizer::isManaged('banners/a.webp'));
        $this->assertTrue(ImageOptimizer::isManaged('shipments/a.webp'));
        $this->assertFalse(ImageOptimizer::isManaged('CELANA DALAM/a.jpg'));
        $this->assertFalse(ImageOptimizer::isManaged('products/../.env'));
        $this->assertFalse(ImageOptimizer::isManaged('productsx/a.webp'));
    }
}
