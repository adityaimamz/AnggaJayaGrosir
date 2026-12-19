import '../css/store.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

// Gambar & font toko masuk manifest Vite agar bisa dipakai Vite::asset() di Blade.
import.meta.glob(['../store/images/**', '../store/fonts/*.woff2']);

const appName = 'Angga Jaya Grosir';

createInertiaApp({
    title: (title) => (title ? `${title} | ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/Store/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#ffbf50',
    },
});
