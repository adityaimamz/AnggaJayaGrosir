import '../css/app.css';
import './bootstrap';

import AppToaster from '@/Components/ui/sonner';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            // Halaman toko (Pages/Store) punya entri sendiri: resources/js/store.tsx.
            import.meta.glob(['./Pages/**/*.tsx', '!./Pages/Store/**']),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <>
                <App {...props} />
                <AppToaster />
            </>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});
