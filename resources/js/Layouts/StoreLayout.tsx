import Icon from '@/Components/Storefront/Icon';
import PanelDialog from '@/Components/Storefront/PanelDialog';
import {
    PanelContext,
    type CustomPanel,
    type PanelApi,
    type PanelKind,
    type PanelState,
} from '@/Components/Storefront/panels';
import {
    BranchAddress,
    CategoryLinks,
    HashLink,
    Logo,
    NAV_LINKS,
    activeNav,
} from '@/Components/Storefront/SiteParts';
import { useSite } from '@/hooks/useSite';
import { useCartItems, useWishlistItems } from '@/hooks/useStoredList';
import { CHAT_MESSAGE, phoneIntl } from '@/lib/shop';
import { useWhatsapp } from '@/lib/whatsapp';
import { Link, router, usePage } from '@inertiajs/react';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type MouseEvent,
    type ReactNode,
} from 'react';

/** Halaman yang sudah menampilkan kartu cabang: footer menampilkan tautan. */
const PAGES_WITH_BRANCHES = ['Store/About', 'Store/Contact'];

function InfoBar() {
    const site = useSite();
    const [still, setStill] = useState(false);
    const items = site.announcement.enabled
        ? site.announcement.items.filter(Boolean)
        : [];
    const text = items.length ? items.join('     ✦     ') + '     ✦     ' : '';

    return (
        <div className="info">
            <div className="wrap">
                <span
                    className={`ticker${still ? 'still' : ''}`}
                    onClick={() => setStill((value) => !value)}
                >
                    <span>{text}</span>
                    <span>{text}</span>
                </span>
                <div>
                    {site.contact.hours && (
                        <span>
                            <Icon name="Clock3" /> {site.contact.hours}
                        </span>
                    )}
                    <HashLink href="/#pesan">
                        <Icon name="ClipboardList" />
                        Cara Pesan
                    </HashLink>
                    <HashLink href="/hubungi-kami#cabang">
                        <Icon name="MapPin" /> Lokasi toko
                    </HashLink>
                </div>
            </div>
        </div>
    );
}

function SiteHeader({ open }: Readonly<{ open: (panel: PanelKind) => void }>) {
    const { url } = usePage();
    const current = activeNav(url);
    const cartCount = useCartItems().length;
    const favoriteCount = useWishlistItems().length;
    const [choices, setChoices] = useState(false);
    const browse = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!choices) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setChoices(false);
                browse.current?.focus();
            }
        };
        const onOutside = (event: Event) => {
            const target = event.target as Element | null;
            if (!target?.closest?.('#choices,#browse')) setChoices(false);
        };

        document.addEventListener('keydown', onKey);
        document.addEventListener('focusin', onOutside);
        document.addEventListener('click', onOutside);

        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('focusin', onOutside);
            document.removeEventListener('click', onOutside);
        };
    }, [choices]);

    useEffect(() => setChoices(false), [url]);

    const navLink = (href: string, label: string) => (
        <Link
            key={href}
            href={href}
            aria-current={current === href ? 'page' : undefined}
        >
            {label}
        </Link>
    );

    return (
        <header>
            <div className="wrap bar">
                <button
                    type="button"
                    className="icon mobile"
                    aria-label="Buka menu"
                    onClick={() => open('menu')}
                >
                    <Icon name="Menu" />
                </button>
                <Logo />
                <nav aria-label="Navigasi utama">
                    {navLink('/', 'Beranda')}
                    <div className="catalog-link">
                        {navLink('/products', 'Katalog')}
                        <button
                            type="button"
                            id="browse"
                            ref={browse}
                            aria-expanded={choices}
                            aria-controls="choices"
                            aria-label="Buka kategori"
                            onClick={() => setChoices((value) => !value)}
                        >
                            <Icon name="ChevronDown" />
                        </button>
                    </div>
                    {NAV_LINKS.slice(2).map((link) =>
                        navLink(link.href, link.label),
                    )}
                </nav>
                <div className="actions">
                    <button
                        type="button"
                        className="find"
                        aria-label="Cari produk atau merek"
                        onClick={() => open('search')}
                    >
                        <Icon name="Search" />
                        <span>Cari produk atau merek...</span>
                    </button>
                    <button
                        type="button"
                        className="icon"
                        aria-label="Favorit"
                        onClick={() => open('favorites')}
                    >
                        <Icon name="Heart" />
                        <b className="count" hidden={!favoriteCount}>
                            {favoriteCount}
                        </b>
                    </button>
                    <button
                        type="button"
                        className="icon"
                        aria-label="Keranjang"
                        onClick={() => open('cart')}
                    >
                        <Icon name="ShoppingBag" />
                        <b className="count">{cartCount}</b>
                    </button>
                </div>
                <div id="choices" hidden={!choices}>
                    <Link href="/products" onClick={() => setChoices(false)}>
                        Semua produk
                    </Link>
                    <CategoryLinks onClick={() => setChoices(false)} />
                </div>
            </div>
        </header>
    );
}

function SocialLinks() {
    const { social } = useSite();
    const links = [
        {
            label: 'Instagram',
            href: social.instagram,
            icon: (
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r=".6" />
                </svg>
            ),
        },
        {
            label: 'Facebook',
            href: social.facebook,
            icon: (
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 22v-9h3l.6-4H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9z" />
                </svg>
            ),
        },
        {
            label: 'TikTok',
            href: social.tiktok,
            icon: (
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13 2h3a5 5 0 0 0 5 5v4a9 9 0 0 1-5-2v7a6.5 6.5 0 1 1-7-7v4a2.6 2.6 0 1 0 3 3V2z" />
                </svg>
            ),
        },
    ].filter((link) => link.href);

    if (!links.length) return null;

    return (
        <div className="social">
            {links.map((link) => (
                <a
                    key={link.label}
                    href={link.href ?? undefined}
                    aria-label={link.label}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {link.icon}
                </a>
            ))}
        </div>
    );
}

function backToTop(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const main = document.getElementById('utama');

    if (main) {
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0 });
}

function SiteFooter({ hideLocations }: Readonly<{ hideLocations: boolean }>) {
    const site = useSite();
    const wa = useWhatsapp();

    return (
        <footer id="lokasi">
            <div className="wrap">
                <div className="footerInfo">
                    <div>
                        <Logo />
                        {site.footer.description && (
                            <p id="summary">{site.footer.description}</p>
                        )}
                        <SocialLinks />
                    </div>

                    <div className="care">
                        <h3>Hubungi kami</h3>
                        <a
                            className="more"
                            href={wa.link(CHAT_MESSAGE)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Chat WhatsApp admin"
                        >
                            <Icon name="Wa" />
                            <span id="phone">{phoneIntl(wa.number)}</span>
                        </a>
                        {site.contact.hours && (
                            <p id="hours">
                                <Icon name="Clock3" />
                                {site.contact.hours}
                            </p>
                        )}
                        <Link className="more" href="/hubungi-kami">
                            Tanya admin <Icon name="ArrowRight" />
                        </Link>
                    </div>
                    <div className="locations" hidden={hideLocations}>
                        {site.contact.branches.map((branch) => (
                            <div key={branch.name}>
                                <BranchAddress {...branch} />
                            </div>
                        ))}
                    </div>

                    <div className="footLinks">
                        <h3>Jelajahi toko</h3>
                        <Link href="/products">Katalog produk</Link>
                        <HashLink href="/#pesan">Cara pesan</HashLink>
                        <Link href="/testimoni">Testimoni</Link>
                        <Link href="/tentang-kami">Tentang kami</Link>
                    </div>
                </div>
                <div className="copyright">
                    <span>© {new Date().getFullYear()} Angga Jaya Grosir</span>
                    <a href="#utama" onClick={backToTop}>
                        Kembali ke atas <Icon name="ArrowUp" />
                    </a>
                </div>
            </div>
        </footer>
    );
}

/** Kerangka semua halaman toko (persistent layout Inertia). */
export default function StoreLayout({
    children,
}: Readonly<{ children: ReactNode }>) {
    const { component } = usePage();
    const [panel, setPanel] = useState<PanelState | null>(null);

    const open = useCallback((next: PanelKind | CustomPanel) => {
        setPanel(
            typeof next === 'string'
                ? { kind: next }
                : { kind: 'custom', ...next },
        );
    }, []);
    const close = useCallback(() => setPanel(null), []);
    const api = useMemo<PanelApi>(() => ({ open, close }), [open, close]);

    // Panel tertutup setiap pindah halaman.
    useEffect(() => router.on('navigate', () => setPanel(null)), []);

    // Tautan lama /cart dan /wishlist: /?panel=keranjang|favorit.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const requested = params.get('panel');
        const kind =
            requested === 'keranjang'
                ? 'cart'
                : requested === 'favorit'
                  ? 'favorites'
                  : null;

        if (!requested) return;
        if (kind) setPanel({ kind });

        params.delete('panel');
        const query = params.toString();
        history.replaceState(
            history.state,
            '',
            window.location.pathname +
                (query ? `?${query}` : '') +
                window.location.hash,
        );
    }, []);

    return (
        <PanelContext.Provider value={api}>
            <a className="skip" href="#utama" onClick={backToTop}>
                Lewati navigasi
            </a>
            <InfoBar />
            <SiteHeader open={open} />
            <main id="utama">{children}</main>
            <SiteFooter
                hideLocations={PAGES_WITH_BRANCHES.includes(component)}
            />
            <PanelDialog panel={panel} open={open} close={close} />
        </PanelContext.Provider>
    );
}

/** Pasang layout persisten: `Page.layout = storeLayout`. */
export const storeLayout = (page: ReactNode) => (
    <StoreLayout>{page}</StoreLayout>
);
