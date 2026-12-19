<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="description" content="Temukan pakaian dalam, singlet, handuk, dan perlengkapan bayi dengan harga grosir per lusin. Pesan dari Tangerang lewat WhatsApp.">
        <meta name="theme-color" content="#10483c">
        <link rel="icon" type="image/png" href="{{ Vite::asset('resources/store/images/aj.png') }}">
        <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/store/fonts/jakarta.woff2') }}" crossorigin>
        <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/store/fonts/literata.woff2') }}" crossorigin>

        <title inertia>Angga Jaya Grosir — Pakaian dalam untuk toko &amp; reseller</title>

        @routes
        @viteReactRefresh
        @vite(['resources/js/store.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body>
        @inertia
    </body>
</html>
