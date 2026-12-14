<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSiteSettingsRequest;
use App\Support\ImageOptimizer;
use App\Support\MediaUrl;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class SiteSettingController extends Controller
{
    public function __construct(
        private readonly SiteSettings $settings,
        private readonly ImageOptimizer $imageOptimizer,
    ) {}

    public function edit(): Response
    {
        $settings = $this->settings->all();

        return Inertia::render('Admin/SiteSettings', [
            'settings' => $settings,
            'imageUrls' => [
                'hero' => MediaUrl::resolve($settings['hero']['image_path'] ?? null),
                'about' => MediaUrl::resolve($settings['about']['image_path'] ?? null),
            ],
        ]);
    }

    public function update(UpdateSiteSettingsRequest $request, string $group): RedirectResponse
    {
        $values = $request->settingValues();

        if (in_array($group, SiteSettings::IMAGE_GROUPS, true)) {
            $disk = (string) config('media.disk', 'public');
            $current = $this->settings->group($group)['image_path'] ?? null;
            $current = is_string($current) ? $current : null;

            if ($request->hasFile('image_file')) {
                $values['image_path'] = $this->imageOptimizer->storeOptimized(
                    file: $request->file('image_file'),
                    disk: $disk,
                    directory: 'site',
                    oldPath: $current,
                );
            } elseif ($request->boolean('remove_image') && $current !== null) {
                $this->imageOptimizer->deleteMany([$current], $disk);
                $values['image_path'] = null;
            }
        }

        $this->settings->update($group, $values);

        return redirect()
            ->route('admin.site-settings.edit', ['tab' => $group])
            ->with('success', 'Pengaturan website berhasil disimpan.');
    }
}
