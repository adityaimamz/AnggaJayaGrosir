import { useNavCategories } from '@/hooks/useSite';
import { useWishlistItems } from '@/hooks/useStoredList';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
} from '@headlessui/react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronRight, MessageCircle, Search, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';

interface SiteMenuProps {
    open: boolean;
    onClose: () => void;
}

const LINKS = [
    { label: 'Home', href: '/', match: (path: string) => path === '/' },
    {
        label: 'Katalog',
        href: '/products',
        match: (path: string) =>
            path.startsWith('/products') || path.startsWith('/product/'),
    },
    {
        label: 'Testimoni',
        href: '/testimoni',
        match: (path: string) => path.startsWith('/testimoni'),
    },
    {
        label: 'Tentang Kami',
        href: '/tentang-kami',
        match: (path: string) => path.startsWith('/tentang-kami'),
    },
    {
        label: 'Hubungi Kami',
        href: '/tentang-kami#hubungi',
        match: () => false,
    },
    {
        label: 'Wishlist',
        href: '/wishlist',
        match: (path: string) => path.startsWith('/wishlist'),
    },
] as const;

/**
 * Menu layar penuh (board A2Menu): cari, tautan bernomor 01–06, kategori
 * utama, tombol WhatsApp menempel di bawah. Di layar lebar tampil sebagai
 * panel kiri.
 */
export default function SiteMenu({ open, onClose }: Readonly<SiteMenuProps>) {
    const { url } = usePage();
    const path = url.split(/[?#]/)[0];
    const categories = useNavCategories();
    const wishlistCount = useWishlistItems().length;
    const whatsapp = useWhatsapp();
    const [query, setQuery] = useState('');

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        const search = query.trim();

        onClose();
        router.get('/products', search ? { search } : {});
    };

    return (
        <Dialog open={open} onClose={onClose} className="relative z-50">
            <DialogBackdrop
                transition
                className="bg-ink/40 fixed inset-0 hidden transition-opacity duration-200 data-closed:opacity-0 sm:block"
            />
            <DialogPanel
                transition
                className="fixed inset-y-0 left-0 flex w-full flex-col bg-white transition-transform duration-300 ease-out data-closed:-translate-x-full sm:max-w-[440px]"
            >
                <DialogTitle className="sr-only">Menu</DialogTitle>
                <div className="border-line flex h-16 flex-none items-center justify-between border-b pr-3 pl-5">
                    <Link
                        href="/"
                        onClick={onClose}
                        aria-label="Angga Jaya Grosir, ke beranda"
                    >
                        <img
                            src="/logo%20AJ.png"
                            alt="Angga Jaya"
                            className="block h-9 w-auto"
                        />
                    </Link>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup menu"
                        className="flex size-11 items-center justify-center"
                    >
                        <X className="size-6" aria-hidden="true" />
                    </button>
                </div>

                <div className="hide-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-8">
                    <form
                        role="search"
                        onSubmit={submitSearch}
                        className="border-ink flex items-center gap-2.5 border-b-2"
                    >
                        <Search
                            className="text-muted size-5"
                            aria-hidden="true"
                        />
                        <label htmlFor="menu-search" className="sr-only">
                            Cari artikel
                        </label>
                        <input
                            id="menu-search"
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Cari nama artikel atau merek"
                            className="text-ink h-[54px] min-w-0 flex-1 border-0 bg-transparent px-0 text-base font-medium outline-none focus:ring-0"
                        />
                    </form>

                    <nav aria-label="Menu utama" className="mt-2">
                        {LINKS.map((item, index) => {
                            const active = item.match(path);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    aria-current={active ? 'page' : undefined}
                                    className="border-line group grid min-h-[60px] grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-2 border-b"
                                >
                                    <span className="font-headline text-[13px] font-bold text-slate-400 tabular-nums">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <span
                                        className={cn(
                                            'heading-tight group-hover:text-brand-hover text-[28px]',
                                            active && 'text-brand',
                                        )}
                                    >
                                        {item.label}
                                    </span>
                                    {item.href === '/wishlist' &&
                                    wishlistCount > 0 ? (
                                        <span className="bg-brand-soft text-brand-ink inline-flex h-[26px] min-w-[26px] items-center justify-center rounded-full px-2 text-[13px] font-extrabold tabular-nums">
                                            {wishlistCount}
                                        </span>
                                    ) : (
                                        <ChevronRight
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {categories.length > 0 && (
                        <>
                            <p className="text-muted mt-6 text-xs font-bold">
                                Kategori
                            </p>
                            <div className="mt-1 grid grid-cols-2 gap-x-4">
                                {categories.map((category) => (
                                    <Link
                                        key={category.title}
                                        href={
                                            category.slug
                                                ? `/products?category=${encodeURIComponent(category.slug)}`
                                                : '/products'
                                        }
                                        onClick={onClose}
                                        className="text-ink-soft hover:text-brand-hover flex min-h-10 items-center text-[15px]"
                                    >
                                        {category.title}
                                    </Link>
                                ))}
                            </div>
                        </>
                    )}
                    <Link
                        href="/products"
                        onClick={onClose}
                        className="text-brand hover:text-brand-hover mt-1 inline-flex min-h-11 items-center gap-1.5 font-bold"
                    >
                        Semua kategori
                        <ChevronRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>

                <div className="border-line flex flex-none flex-col gap-2 border-t bg-white px-5 pt-3.5 pb-[max(18px,env(safe-area-inset-bottom))]">
                    <a
                        href={whatsapp.link()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(btn.wa, 'h-[54px] tabular-nums')}
                    >
                        <MessageCircle className="size-5" aria-hidden="true" />
                        WhatsApp {whatsapp.display}
                    </a>
                    {whatsapp.hours && (
                        <span className="text-muted text-center text-[13px]">
                            {whatsapp.hours}
                        </span>
                    )}
                </div>
            </DialogPanel>
        </Dialog>
    );
}
