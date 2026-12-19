<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validasi per grup pengaturan (route parameter {group}).
 * Grup hero & about menerima `image_file` (unggah) atau `remove_image`.
 */
final class UpdateSiteSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $image = [
            'image_file' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_image' => ['nullable', 'boolean'],
        ];

        return match ((string) $this->route('group')) {
            'announcement' => [
                'enabled' => ['required', 'boolean'],
                'items' => ['present', 'array', 'max:6'],
                'items.*' => ['required', 'string', 'max:160'],
            ],
            'hero' => [
                'eyebrow' => ['nullable', 'string', 'max:120'],
                'title' => ['required', 'string', 'max:160'],
                'accent' => ['nullable', 'string', 'max:60'],
                'subtitle' => ['nullable', 'string', 'max:400'],
                'stats' => ['required', 'array', 'size:3'],
                'stats.*.value' => ['nullable', 'string', 'max:20'],
                'stats.*.label' => ['nullable', 'string', 'max:60'],
                ...$image,
            ],
            'contact' => [
                'whatsapp_number' => ['required', 'string', 'regex:/^62\d{8,13}$/'],
                'phone_display' => ['nullable', 'string', 'max:30'],
                'hours' => ['nullable', 'string', 'max:120'],
                'branches' => ['present', 'array', 'max:4'],
                'branches.*.name' => ['required', 'string', 'max:80'],
                'branches.*.address' => ['required', 'string', 'max:255'],
                'branches.*.maps_url' => ['nullable', 'url', 'max:500'],
            ],
            'social' => [
                'instagram' => ['nullable', 'url', 'max:255'],
                'facebook' => ['nullable', 'url', 'max:255'],
                'tiktok' => ['nullable', 'url', 'max:255'],
            ],
            'footer' => [
                'description' => ['nullable', 'string', 'max:500'],
            ],
            'about' => [
                'title' => ['required', 'string', 'max:120'],
                'body' => ['nullable', 'string', 'max:5000'],
                ...$image,
            ],
            default => [],
        };
    }

    public function messages(): array
    {
        return [
            'whatsapp_number.regex' => 'Nomor WhatsApp harus diawali 62 tanpa spasi, mis. 6285133842871.',
            'stats.size' => 'Statistik hero harus berisi tepat 3 angka.',
        ];
    }

    /**
     * Nilai yang disimpan ke site_settings (tanpa field berkas).
     *
     * @return array<string, mixed>
     */
    public function settingValues(): array
    {
        $values = $this->validated();
        unset($values['image_file'], $values['remove_image']);

        if (isset($values['items']) && is_array($values['items'])) {
            $values['items'] = array_values($values['items']);
        }
        if (isset($values['branches']) && is_array($values['branches'])) {
            $values['branches'] = array_values(array_map(static fn (array $branch): array => [
                'name' => $branch['name'],
                'address' => $branch['address'],
                'maps_url' => $branch['maps_url'] ?? null,
            ], $values['branches']));
        }
        if (isset($values['stats']) && is_array($values['stats'])) {
            $values['stats'] = array_values(array_map(static fn (array $stat): array => [
                'value' => (string) ($stat['value'] ?? ''),
                'label' => (string) ($stat['label'] ?? ''),
            ], $values['stats']));
        }

        return $values;
    }
}
