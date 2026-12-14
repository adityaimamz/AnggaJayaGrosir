<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\BrandLogo;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

/** Simpan logo merek (store: gambar wajib; update: gambar opsional). */
final class SaveBrandLogoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $creating = $this->route('brandLogo') === null;

        return [
            'name' => ['required', 'string', 'max:80'],
            'image_file' => [$creating ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($this->route('brandLogo') === null && BrandLogo::query()->count() >= BrandLogo::MAX_LOGOS) {
                    $validator->errors()->add(
                        'image_file',
                        'Maksimal '.BrandLogo::MAX_LOGOS.' logo merek. Hapus salah satu logo dulu.',
                    );
                }
            },
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nama merek',
            'image_file' => 'logo',
            'sort_order' => 'urutan',
        ];
    }
}
