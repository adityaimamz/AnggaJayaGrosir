import Icon, { type IconName } from '@/Components/Storefront/Icon';
import { ImagePhoto } from '@/Components/Storefront/Photo';
import { PriceTag } from '@/Components/Storefront/ProductCard';
import {
    activeNav,
    CategoryLinks,
    HashLink,
    Logo,
    NAV_LINKS,
} from '@/Components/Storefront/SiteParts';
import type {
    CustomPanel,
    PanelKind,
    PanelState,
} from '@/Components/Storefront/panels';
import { useSite } from '@/hooks/useSite';
import { useCartItems, useWishlistItems } from '@/hooks/useStoredList';
import { formatRupiah } from '@/lib/format';
import { catalogUrl, formatQtyUnit, productUrl } from '@/lib/shop';
import {
    readCart,
    readWishlist,
    writeCart,
    writeWishlist,
} from '@/lib/storage';
import { useWhatsapp } from '@/lib/whatsapp';
import type { CartItem, ProductSummary } from '@/types/domain';
import { Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface PanelProps {
    open: (panel: PanelKind | CustomPanel) => void;
    close: () => void;
}

/** Keadaan kosong panel: ikon, teks, tombol "Lihat katalog". */
export function EmptyState({
    icon,
    text,
    onNavigate,
}: Readonly<{ icon: IconName; text: string; onNavigate?: () => void }>) {
    return (
        <div className="empty">
            <Icon name={icon} />
            {text}
            <Link className="btn primary" href="/products" onClick={onNavigate}>
                Lihat katalog
            </Link>
        </div>
    );
}

/** Baris ringkas produk: foto kecil, nama, harga. */
function Mini({
    slug,
    name,
    image,
    price,
    unit,
    onNavigate,
}: Readonly<{
    slug: string;
    name: string;
    image: string | null;
    price: number;
    unit?: string | null;
    onNavigate?: () => void;
}>) {
    return (
        <Link className="mini" href={productUrl(slug)} onClick={onNavigate}>
            <ImagePhoto src={image} alt="" />
            <span>
                <strong>{name}</strong>
                <PriceTag price={price} unit={unit} />
            </span>
        </Link>
    );
}

export const lineTotal = (item: CartItem) => item.price * item.quantity;
export const cartTotal = (items: CartItem[]) =>
    items.reduce((sum, item) => sum + lineTotal(item), 0);
export const minimumOf = (item: CartItem) =>
    Math.max(1, Number(item.minQuantity ?? 1));

/** Ubah jumlah satu baris keranjang (tidak kurang dari minimum produk). */
export function changeQuantity(index: number, delta: number) {
    const items = readCart();
    const item = items[index];
    if (!item) return;

    item.quantity = Math.min(
        999,
        Math.max(minimumOf(item), item.quantity + delta),
    );
    writeCart(items);
}

export function removeLine(index: number) {
    writeCart(readCart().filter((_, i) => i !== index));
}

/** "M", "L / Hitam"; varian tanpa nama ("Default") tidak ditampilkan. */
export const sizeOf = (item: CartItem) =>
    item.variantLabel && item.variantLabel !== 'Default'
        ? item.variantLabel
        : '';

function CartPanel({ close }: Readonly<PanelProps>) {
    const items = useCartItems();

    if (!items.length) {
        return (
            <EmptyState
                icon="ShoppingBag"
                text="Keranjang masih kosong."
                onNavigate={close}
            />
        );
    }

    return (
        <>
            {items.map((item, index) => {
                const size = sizeOf(item);

                return (
                    <div
                        className="line"
                        key={`${item.id}-${item.variantLabel}`}
                    >
                        <ImagePhoto src={item.image} alt="" />
                        <div>
                            <strong>{item.name}</strong>
                            {size && <p className="muted">Ukuran {size}</p>}
                            <span className="price">
                                {formatRupiah(lineTotal(item))}
                            </span>
                            <div className="title">
                                <div className="quantity">
                                    <button
                                        type="button"
                                        className="icon"
                                        aria-label="Kurangi jumlah"
                                        disabled={
                                            item.quantity <= minimumOf(item)
                                        }
                                        onClick={() =>
                                            changeQuantity(index, -1)
                                        }
                                    >
                                        <Icon name="Minus" />
                                    </button>
                                    <span>
                                        {formatQtyUnit(
                                            item.quantity,
                                            item.pack,
                                        )}
                                    </span>
                                    <button
                                        type="button"
                                        className="icon"
                                        aria-label="Tambah jumlah"
                                        disabled={item.quantity >= 999}
                                        onClick={() => changeQuantity(index, 1)}
                                    >
                                        <Icon name="Plus" />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    className="icon"
                                    aria-label={`Hapus ${item.name}`}
                                    onClick={() => removeLine(index)}
                                >
                                    <Icon name="Trash2" />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
            <div className="title summary">
                <strong>Total sementara</strong>
                <b>{formatRupiah(cartTotal(items))}</b>
            </div>
            <p className="muted">Belum termasuk ongkir.</p>
            <Link className="btn primary" href="/checkout" onClick={close}>
                Isi data pengiriman <Icon name="ArrowRight" />
            </Link>
            <Link className="btn outline" href="/products" onClick={close}>
                Lanjut belanja
            </Link>
        </>
    );
}

function FavoritesPanel({ close }: Readonly<PanelProps>) {
    const items = useWishlistItems();

    if (!items.length) {
        return (
            <EmptyState
                icon="Heart"
                text="Belum ada produk favorit."
                onNavigate={close}
            />
        );
    }

    return (
        <>
            {items.map((item) => (
                <div className="line" key={item.id}>
                    <Mini
                        slug={item.slug}
                        name={item.name}
                        image={item.image}
                        price={item.minPrice}
                        unit={item.unitLabel}
                        onNavigate={close}
                    />
                    <button
                        type="button"
                        className="icon"
                        aria-label={`Hapus ${item.name} dari favorit`}
                        aria-pressed="true"
                        onClick={() =>
                            writeWishlist(
                                readWishlist().filter(
                                    (saved) => saved.id !== item.id,
                                ),
                            )
                        }
                    >
                        <Icon name="Heart" />
                    </button>
                </div>
            ))}
        </>
    );
}

function SearchPanel({ close }: Readonly<PanelProps>) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<ProductSummary[] | null>(null);
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => input.current?.focus(), []);

    useEffect(() => {
        const controller = new AbortController();
        const timer = window.setTimeout(
            () => {
                axios
                    .get<{ data: ProductSummary[] }>('/cari', {
                        params: { q: query.trim() },
                        signal: controller.signal,
                    })
                    .then((response) => setResults(response.data.data))
                    .catch((error: unknown) => {
                        if (!axios.isCancel(error)) setResults([]);
                    });
            },
            query ? 220 : 0,
        );

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query]);

    return (
        <>
            <input
                id="query"
                ref={input}
                type="search"
                aria-label="Cari produk atau merek"
                placeholder="Cari produk atau merek..."
                value={query}
                maxLength={100}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' && query.trim()) {
                        close();
                        router.visit(catalogUrl({ search: query.trim() }));
                    }
                }}
            />
            <div id="results" aria-live="polite">
                {results === null ? null : results.length ? (
                    results.map((product) => (
                        <Mini
                            key={product.id}
                            slug={product.slug}
                            name={product.name}
                            image={product.image}
                            price={product.minPrice}
                            unit={product.unitLabel}
                            onNavigate={close}
                        />
                    ))
                ) : (
                    <EmptyState
                        icon="Search"
                        text="Produk tidak ditemukan. Coba kata lain."
                        onNavigate={close}
                    />
                )}
            </div>
        </>
    );
}

function MenuPanel({ open, close }: Readonly<PanelProps>) {
    const { url } = usePage();
    const current = activeNav(url);
    const site = useSite();
    const wa = useWhatsapp();
    const cartCount = useCartItems().length;
    const favoriteCount = useWishlistItems().length;

    return (
        <div className="menu">
            <button
                type="button"
                className="mobileSearch"
                onClick={() => open('search')}
            >
                <Icon name="Search" /> Cari produk atau merek...
            </button>
            {NAV_LINKS.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    aria-current={current === link.href ? 'page' : undefined}
                    onClick={close}
                >
                    {link.label}
                    <Icon name="ChevronRight" />
                </Link>
            ))}
            <HashLink href="/#pesan" onClick={close}>
                Cara Pesan
                <Icon name="ChevronRight" />
            </HashLink>
            <div className="quick">
                <button type="button" onClick={() => open('favorites')}>
                    <Icon name="Heart" />
                    Favorit ({favoriteCount})
                </button>
                <button type="button" onClick={() => open('cart')}>
                    <Icon name="ShoppingBag" />
                    Keranjang ({cartCount})
                </button>
            </div>
            <h3>Kategori produk</h3>
            <div className="shortcuts">
                <CategoryLinks onClick={close} />
            </div>
            <a
                className="btn primary"
                target="_blank"
                rel="noopener noreferrer"
                href={wa.link('Halo Admin Angga Jaya, saya ingin bertanya.')}
            >
                <Icon name="Wa" />
                Chat WhatsApp
            </a>
            {site.contact.hours && <p id="menuHours">{site.contact.hours}</p>}
        </div>
    );
}

const TITLES: Record<PanelKind, string> = {
    cart: 'Keranjang',
    favorites: 'Produk favorit',
    search: 'Cari produk',
    menu: 'Angga Jaya Grosir',
};

/** `<dialog>` panel samping (kanan) yang dipakai semua panel toko. */
export default function PanelDialog({
    panel,
    open,
    close,
}: Readonly<PanelProps & { panel: PanelState | null }>) {
    const dialog = useRef<HTMLDialogElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const node = dialog.current;
        if (!node) return;

        if (panel) {
            if (!node.open) node.showModal();
            node.scrollTop = 0;
            if (panel.kind !== 'search')
                closeButton.current?.focus({ preventScroll: true });
        } else if (node.open) {
            node.close();
        }
    }, [panel]);

    let title: ReactNode = null;
    let body: ReactNode = null;

    if (panel?.kind === 'custom') {
        title = panel.title;
        body = panel.body;
    } else if (panel) {
        title =
            panel.kind === 'menu' ? (
                <Logo onClick={close} />
            ) : (
                TITLES[panel.kind]
            );
        const Body = {
            cart: CartPanel,
            favorites: FavoritesPanel,
            search: SearchPanel,
            menu: MenuPanel,
        }[panel.kind];
        body = <Body open={open} close={close} />;
    }

    return (
        <dialog
            ref={dialog}
            aria-labelledby="panelTitle"
            onClose={close}
            onClick={(event) => {
                const node = dialog.current;
                if (!node || event.target !== node) return;
                const rect = node.getBoundingClientRect();
                if (
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom
                ) {
                    close();
                }
            }}
        >
            <div className="panelHead">
                <h2 id="panelTitle">{title}</h2>
                <button
                    type="button"
                    className="icon"
                    id="close"
                    aria-label="Tutup"
                    ref={closeButton}
                    onClick={close}
                >
                    <Icon name="X" />
                </button>
            </div>
            <div id="body">{body}</div>
        </dialog>
    );
}
