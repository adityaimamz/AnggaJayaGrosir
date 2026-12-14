<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Support\SiteSettings;
use Inertia\Inertia;
use Inertia\Response;

final class AboutPageController extends Controller
{
    public function __invoke(SiteSettings $settings): Response
    {
        $branches = $settings->group('contact')['branches'] ?? [];

        return Inertia::render('About', [
            'facts' => [
                'productCount' => Product::query()->where('is_active', true)->count(),
                'brandCount' => Brand::query()->count(),
                'categoryCount' => Category::query()->count(),
                'branchCount' => is_array($branches) ? count($branches) : 0,
            ],
        ]);
    }
}
