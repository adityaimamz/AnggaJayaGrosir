# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The full project guide (architecture, domain model, routes, business flows, conventions, known caveats) lives in `AGENTS.md` and is imported below. Treat the actual code as the source of truth when the two disagree; `README.md` is the untouched Laravel template and `implementation_plan.md` is a historical security-audit note.

@AGENTS.md

## Revamp in progress
The storefront was rebuilt 1:1 from the owner's final HTML prototype (`prototype/`, pine/honey palette), replacing the earlier Arah A/A2 pages. Read `docs/revamp-handoff.md` first: it lists routes, the two-root-view setup, deviations from the prototype, deploy steps and open owner questions. Nothing is committed yet.

## Quick reference

### Commands
```bash
php artisan serve & npm run dev          # local dev (Laravel + Vite on 127.0.0.1)
npm run build                            # tsc type-check + vite build — run before finishing any frontend work
npm run lint                             # eslint --fix on resources/js
./vendor/bin/pint                        # PHP formatting
php artisan test                         # full PHPUnit suite
php artisan test --filter=SomeTest       # single test class or method
php artisan test tests/Feature/ExampleTest.php
```

**Before running tests:** `phpunit.xml` has the sqlite `:memory:` lines commented out, so tests rely on a local, gitignored `.env.testing` (sqlite `:memory:`). `tests/TestCase.php` aborts unless the DB is `:memory:` or ends in `_test`, so a missing `.env.testing` fails loudly instead of wiping `.env`'s database. Legacy Breeze tests (`tests/Feature/Auth/*` for registration/reset/verification/password update, `ProfileTest`) target routes that were deliberately removed and are expected to fail.

### Big-picture architecture
- **Laravel 11 + Inertia (React 18/TS strict) SPA.** Controllers return `Inertia::render('<Page>')` with props shaped by `app/Http/Resources/*` and `app/Data/*` DTOs, which convert snake_case DB/request fields to camelCase. Every change there must be mirrored in `resources/js/types/domain.ts`. Exceptions: `Banner` is passed raw (snake_case), and `BrandManagementController` returns JSON consumed via axios inside `Admin/Products.tsx`.
- **No customer accounts.** Cart and wishlist live only in `localStorage` (`cart_items`, `wishlist_items`); after mutating them, dispatch `cart:updated` / `wishlist:updated` on `globalThis` so the store header and panels stay in sync. Only admin users exist (`users.role`), and only login/logout routes are enabled. Do not re-enable registration or password reset without explicit approval.
- **Checkout = server-validated WhatsApp handoff.** `Pages/Store/Checkout.tsx` (`/checkout`) POSTs to `/checkout/wa-orders`; the server re-prices every item from `Product::variants` (never trusting the client price), stores a `WhatsappOrder`, and returns `orderCode` (`WA-` + 6-digit id). The client draws the invoice PNG on a canvas and only then enables the `wa.me` link (number from CMS `site.contact.whatsappNumber`, fallback `VITE_WHATSAPP_NUMBER`).
- **Products are multi-variant JSON.** `variant_types` (≤2) and `variants[]` (`options`, `price`, `stock`); `min_price` is recomputed on store/update; `max_price`/`total_stock`/`sizes` are accessors. Images go through `App\Support\ImageOptimizer` (WebP, ≤1600px, ≤5 per product). Updates that upload files must be sent as `POST` with `_method: 'PUT'`.
- **Two front ends, two root views.** Storefront = `resources/views/store.blade.php` + entry `resources/js/store.tsx` + pages `Pages/Store/*` + `resources/css/store.css` (the prototype CSS ported verbatim, **no Tailwind**; add overrides only in its "Penyesuaian untuk toko Laravel" section). Admin/login = `app.blade.php` + `app.tsx` + Tailwind v4 tokens in `@theme` in `resources/css/app.css` (no `tailwind.config.js`). `HandleInertiaRequests::rootView()` picks the view by path and appends it to the asset version, so moving between store and admin is a full reload (409). Store components live in `Components/Storefront/` (not `Components/store`: case-insensitive clash on Windows).
- UI text is in Bahasa Indonesia. Admin: `utils/notify.ts` for toasts, `Components/ui/confirm-dialog` for destructive actions.
