import SiteMenu from '@/Components/store/SiteMenu';
import { useCartItems } from '@/hooks/useStoredList';
import { Link } from '@inertiajs/react';
import { Menu, ShoppingBag } from 'lucide-react';
import { useState } from 'react';

/**
 * Header 3 slot (keputusan desain tetap): menu kiri, logo tengah, keranjang
 * kanan dengan badge jumlah baris. Cari, wishlist dan kontak ada di menu.
 */
export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const cartLines = useCartItems().length;

    return (
        <>
            <header className="border-line sticky top-0 z-40 border-b bg-white">
                <div className="page-wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[76px]">
                    <button
                        type="button"
                        onClick={() => setMenuOpen(true)}
                        aria-label="Buka menu"
                        aria-expanded={menuOpen}
                        className="-ml-2 flex h-11 items-center gap-2.5 justify-self-start px-2 text-[15px] font-semibold"
                    >
                        <Menu className="size-6" aria-hidden="true" />
                        <span className="hidden sm:inline">Menu</span>
                    </button>

                    <Link href="/" aria-label="Angga Jaya Grosir, ke beranda">
                        <img
                            src="/logo%20AJ.png"
                            alt="Angga Jaya"
                            className="block h-9 w-auto md:h-[46px]"
                        />
                    </Link>

                    <Link
                        href="/cart"
                        aria-label={`Keranjang, ${cartLines} item`}
                        className="-mr-2 flex h-11 items-center gap-2 justify-self-end px-2 text-[15px] font-semibold"
                    >
                        <ShoppingBag
                            className="size-[22px]"
                            aria-hidden="true"
                        />
                        <span className="hidden sm:inline">Keranjang</span>
                        {cartLines > 0 && (
                            <span className="bg-brand inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-xs font-bold text-white tabular-nums">
                                {cartLines > 99 ? '99+' : cartLines}
                            </span>
                        )}
                    </Link>
                </div>
            </header>

            <SiteMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        </>
    );
}
