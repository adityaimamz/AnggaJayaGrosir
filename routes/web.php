<?php

use App\Http\Controllers\Admin\BannerManagementController;
use App\Http\Controllers\Admin\BrandLogoManagementController;
use App\Http\Controllers\Admin\BrandManagementController;
use App\Http\Controllers\Admin\CategoryManagementController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\HomeCategoryManagementController;
use App\Http\Controllers\Admin\ProductManagementController;
use App\Http\Controllers\Admin\ShipmentProofManagementController;
use App\Http\Controllers\Admin\SiteSettingController;
use App\Http\Controllers\Admin\TestimonialManagementController;
use App\Http\Controllers\Admin\WhatsappOrderManagementController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProductSearchController;
use App\Http\Controllers\TestimonialPageController;
use App\Http\Controllers\WhatsappCheckoutController;
use App\Support\SiteSettings;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', LandingController::class)->name('home');
Route::get('/products', [HomeController::class, 'index'])->name('products.index');
Route::get('/product/{slug}', [ProductController::class, 'show'])->name('product.show');
// Pencarian cepat di panel "Cari produk" (JSON).
Route::get('/cari', ProductSearchController::class)
    ->middleware('throttle:60,1')
    ->name('products.search');
Route::get('/checkout', fn () => Inertia::render('Store/Checkout'))->name('checkout');
Route::get('/testimoni', TestimonialPageController::class)->name('testimonials');
Route::get('/tentang-kami', fn () => Inertia::render('Store/About'))->name('about');
Route::get('/hubungi-kami', fn () => Inertia::render('Store/Contact'))->name('contact');
// Keranjang dan favorit kini berupa panel; tautan lama membuka panelnya di beranda.
Route::redirect('/cart', '/?panel=keranjang')->name('cart');
Route::redirect('/wishlist', '/?panel=favorit')->name('wishlist');
Route::redirect('/kontak', '/hubungi-kami', 301);
Route::post('/checkout/wa-orders', [WhatsappCheckoutController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('checkout.wa-orders.store');

Route::middleware(['auth'])
    ->get('/dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

Route::middleware(['auth'])->prefix('admin')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('admin.index');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('admin.dashboard');
    Route::get('/products', [ProductManagementController::class, 'index'])->name('admin.products.index');
    Route::post('/products', [ProductManagementController::class, 'store'])->name('admin.products.store');
    Route::put('/products/{product}', [ProductManagementController::class, 'update'])->name('admin.products.update');
    Route::delete('/products/{product}', [ProductManagementController::class, 'destroy'])->name('admin.products.destroy');
    Route::get('/categories', [CategoryManagementController::class, 'index'])->name('admin.categories.index');
    Route::post('/categories', [CategoryManagementController::class, 'store'])->name('admin.categories.store');
    Route::put('/categories/{category}', [CategoryManagementController::class, 'update'])->name('admin.categories.update');
    Route::delete('/categories/{category}', [CategoryManagementController::class, 'destroy'])->name('admin.categories.destroy');
    Route::get('/wa-orders', [WhatsappOrderManagementController::class, 'index'])->name('admin.wa-orders.index');
    Route::delete('/wa-orders', [WhatsappOrderManagementController::class, 'bulkDestroy'])->name('admin.wa-orders.bulk-destroy');
    Route::get('/brands', [BrandManagementController::class, 'index'])->name('admin.brands.index');
    Route::post('/brands', [BrandManagementController::class, 'store'])->name('admin.brands.store');
    Route::put('/brands/{brand}', [BrandManagementController::class, 'update'])->name('admin.brands.update');
    Route::delete('/brands/{brand}', [BrandManagementController::class, 'destroy'])->name('admin.brands.destroy');
    Route::get('/banners', [BannerManagementController::class, 'index'])->name('admin.banners.index');
    Route::post('/banners', [BannerManagementController::class, 'store'])->name('admin.banners.store');
    Route::put('/banners/{banner}', [BannerManagementController::class, 'update'])->name('admin.banners.update');
    Route::delete('/banners/{banner}', [BannerManagementController::class, 'destroy'])->name('admin.banners.destroy');

    // Revamp CMS.
    Route::get('/site-settings', [SiteSettingController::class, 'edit'])->name('admin.site-settings.edit');
    Route::put('/site-settings/{group}', [SiteSettingController::class, 'update'])
        ->whereIn('group', SiteSettings::GROUPS)
        ->name('admin.site-settings.update');
    Route::get('/home-categories', [HomeCategoryManagementController::class, 'index'])->name('admin.home-categories.index');
    Route::post('/home-categories', [HomeCategoryManagementController::class, 'store'])->name('admin.home-categories.store');
    Route::put('/home-categories/{homeCategory}', [HomeCategoryManagementController::class, 'update'])->name('admin.home-categories.update');
    Route::delete('/home-categories/{homeCategory}', [HomeCategoryManagementController::class, 'destroy'])->name('admin.home-categories.destroy');
    Route::get('/testimonials', [TestimonialManagementController::class, 'index'])->name('admin.testimonials.index');
    Route::post('/testimonials', [TestimonialManagementController::class, 'store'])->name('admin.testimonials.store');
    Route::put('/testimonials/{testimonial}', [TestimonialManagementController::class, 'update'])->name('admin.testimonials.update');
    Route::delete('/testimonials/{testimonial}', [TestimonialManagementController::class, 'destroy'])->name('admin.testimonials.destroy');
    Route::get('/brand-logos', [BrandLogoManagementController::class, 'index'])->name('admin.brand-logos.index');
    Route::post('/brand-logos', [BrandLogoManagementController::class, 'store'])->name('admin.brand-logos.store');
    Route::put('/brand-logos/{brandLogo}', [BrandLogoManagementController::class, 'update'])->name('admin.brand-logos.update');
    Route::delete('/brand-logos/{brandLogo}', [BrandLogoManagementController::class, 'destroy'])->name('admin.brand-logos.destroy');
    Route::get('/shipment-proofs', [ShipmentProofManagementController::class, 'index'])->name('admin.shipment-proofs.index');
    Route::post('/shipment-proofs', [ShipmentProofManagementController::class, 'store'])->name('admin.shipment-proofs.store');
    Route::put('/shipment-proofs/{shipmentProof}', [ShipmentProofManagementController::class, 'update'])->name('admin.shipment-proofs.update');
    Route::delete('/shipment-proofs/{shipmentProof}', [ShipmentProofManagementController::class, 'destroy'])->name('admin.shipment-proofs.destroy');
});

require __DIR__.'/auth.php';
