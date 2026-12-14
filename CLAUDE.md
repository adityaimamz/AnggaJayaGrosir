# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The full project guide (architecture, domain model, routes, business flows, conventions, known caveats) lives in `AGENTS.md` and is imported below. Treat the actual code as the source of truth when the two disagree; `README.md` is the untouched Laravel template and `implementation_plan.md` is a historical security-audit note.

@AGENTS.md

## Revamp in progress
A storefront/CMS redesign is mid-flight. Read `docs/revamp-handoff.md` first: the owner chose design A (A2 boards); backend, CMS and storefront/admin React pages are built but not committed and not yet browser-tested. It lists the new pages, dummy-content seeder, deploy steps and open owner questions.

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
- **No customer accounts.** Cart and wishlist live only in `localStorage` (`cart_items`, `wishlist_items`); after mutating them, dispatch `cart:updated` / `wishlist:updated` on `globalThis` so `Navbar` stays in sync. Only admin users exist (`users.role`), and only login/logout routes are enabled. Do not re-enable registration or password reset without explicit approval.
- **Checkout = server-validated WhatsApp handoff.** `CheckoutModal.tsx` POSTs to `/checkout/wa-orders`; the server re-prices every item from `Product::variants` (never trusting the client price), stores a `WhatsappOrder`, and returns `orderCode` (`WA-` + 6-digit id). The client then exports `InvoiceTemplate` to PNG and opens `wa.me/${VITE_WHATSAPP_NUMBER}`.
- **Products are multi-variant JSON.** `variant_types` (≤2) and `variants[]` (`options`, `price`, `stock`); `min_price` is recomputed on store/update; `max_price`/`total_stock`/`sizes` are accessors. Images go through `App\Support\ImageOptimizer` (WebP, ≤1600px, ≤5 per product). Updates that upload files must be sent as `POST` with `_method: 'PUT'`.
- **Styling:** Tailwind v4 with tokens in `@theme` inside `resources/css/app.css` (there is no `tailwind.config.js`). UI text is in Bahasa Indonesia. Use `utils/notify.ts` for toasts, `utils/productBadges.ts` for badges, and `Components/ui/confirm-dialog` for destructive actions.
