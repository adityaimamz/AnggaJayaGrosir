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
            'Grosir pakaian dalam per lusin, 460+ artikel siap kirim',
            'Pesan via WhatsApp, Senin–Sabtu 08.00–17.00 WIB',
            'Kirim ke seluruh Indonesia lewat kargo pilihan Anda',
        ],
    ],

    'hero' => [
        'eyebrow' => 'Dua toko grosir di Jatiuwung dan Curug, Tangerang',
        'title' => 'Pemasok pakaian dalam untuk toko dan reseller.',
        'subtitle' => 'Celana dalam, bra, singlet, handuk dan perlengkapan bayi dari merek yang laris. Harga per lusin, pesan lewat WhatsApp, dikirim lewat kargo ke seluruh Indonesia.',
        'image_path' => null,
        'stats' => [
            ['value' => '', 'label' => 'Lusin terjual'],
            ['value' => '', 'label' => 'Mitra reseller'],
            ['value' => '', 'label' => 'Kota tujuan kirim'],
        ],
    ],

    'contact' => [
        // PERIKSA: kode lama menautkan 6285133842871 tetapi menampilkan 0851-3384-2671.
        'whatsapp_number' => env('VITE_WHATSAPP_NUMBER', '6285133842871'),
        'phone_display' => '0851-3384-2671',
        'hours' => 'Senin–Sabtu, 08.00–17.00 WIB',
        'branches' => [
            [
                'name' => 'Toko Angga Jaya 1',
                'address' => 'Ruko Pasar Jati Baru Blok B No. 15–16, Jatiuwung, Kota Tangerang',
                'maps_url' => 'https://maps.app.goo.gl/xkP6w8QmWb1MMxxK7',
            ],
            [
                'name' => 'Toko Angga Jaya 2',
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
        'description' => 'Grosir pakaian dalam, singlet, handuk dan perlengkapan bayi untuk toko dan reseller di seluruh Indonesia. Dua toko fisik di Tangerang.',
    ],

    'about' => [
        'title' => 'Tentang Angga Jaya',
        'body' => 'Angga Jaya adalah toko grosir pakaian dalam, singlet, handuk dan perlengkapan bayi dengan dua toko fisik di Tangerang. Kami melayani toko dan reseller dari seluruh Indonesia lewat WhatsApp, dengan pengiriman memakai kargo pilihan pelanggan.',
        'image_path' => null,
    ],
];
