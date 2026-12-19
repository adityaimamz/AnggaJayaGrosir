<?php

/*
|--------------------------------------------------------------------------
| Default konten situs (fallback CMS)
|--------------------------------------------------------------------------
|
| Nilai di sini dipakai bila admin belum menyimpan apa pun di menu
| "Pengaturan Website". Setiap grup disimpan di tabel `site_settings`
| (key = nama grup, value = JSON) dan digabung di atas default ini oleh
| App\Support\SiteSettings. Jangan isi angka statistik atau testimoni
| karangan: biarkan kosong agar frontend menyembunyikannya.
|
*/

return [
    'announcement' => [
        'enabled' => true,
        'items' => [
            'Kirim ke seluruh Indonesia lewat kargo pilihan Anda',
            'Belanja grosir per lusin untuk toko & reseller',
        ],
    ],

    'hero' => [
        'eyebrow' => 'Dua toko di Tangerang',
        // Judul tampil sebagai "{title}<br>untuk <em>{accent}</em>".
        'title' => 'Grosir pakaian dalam',
        'accent' => 'toko & reseller',
        'subtitle' => 'Belanja per lusin dari merek pilihan. Mulai dari celana dalam, bra, singlet, hingga perlengkapan bayi dan handuk.',
        'image_path' => null,
        'stats' => [
            ['value' => '', 'label' => 'Lusin terjual'],
            ['value' => '', 'label' => 'Mitra reseller'],
            ['value' => '', 'label' => 'Kota tujuan'],
        ],
    ],

    'contact' => [
        // PERIKSA: kode lama menautkan 6285133842871 tetapi menampilkan 0851-3384-2671.
        'whatsapp_number' => env('VITE_WHATSAPP_NUMBER', '6285133842871'),
        'phone_display' => '0851-3384-2671',
        'hours' => 'Senin–Sabtu, 08.00–17.00 WIB',
        'branches' => [
            [
                'name' => 'Toko Jatiuwung',
                'address' => 'Ruko Pasar Jati Baru Blok B No. 15–16, Jatiuwung, Kota Tangerang',
                'maps_url' => 'https://maps.app.goo.gl/xkP6w8QmWb1MMxxK7',
            ],
            [
                'name' => 'Toko Curug',
                'address' => 'Jl. Kampung Kadu RT 01/RW 02, Kec. Curug, Kab. Tangerang',
                'maps_url' => 'https://maps.app.goo.gl/tUCGqiBfEG6iyV4t8',
            ],
        ],
    ],

    'social' => [
        'instagram' => null,
        'facebook' => null,
        'tiktok' => null,
    ],

    'footer' => [
        'description' => 'Angga Jaya Grosir menyediakan pakaian dalam dan kebutuhan harian untuk toko dan reseller di seluruh Indonesia.',
    ],

    'about' => [
        // "Angga Jaya" di judul tampil miring (em), dan baris baru sebelum "dengan".
        'title' => 'Kenal lebih dekat dengan Angga Jaya',
        'body' => 'Dari dua toko di Tangerang, kami memasok pakaian dalam, singlet, handuk, dan perlengkapan bayi untuk toko dan reseller di seluruh Indonesia.',
        'image_path' => null,
    ],
];
