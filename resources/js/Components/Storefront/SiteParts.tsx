import Icon from '@/Components/Storefront/Icon';
import { CategoryPhoto } from '@/Components/Storefront/Photo';
import { useNavCategories } from '@/hooks/useSite';
import { catalogUrl } from '@/lib/shop';
import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import logo from '../../../store/images/aj.png';

export const NAV_LINKS = [
    { href: '/', label: 'Beranda' },
    { href: '/products', label: 'Katalog' },
    { href: '/testimoni', label: 'Testimoni' },
    { href: '/tentang-kami', label: 'Tentang Kami' },
    { href: '/hubungi-kami', label: 'Hubungi Kami' },
] as const;

/** Tautan nav yang aktif untuk URL sekarang (detail produk = Katalog). */
export function activeNav(url: string): string {
    const path = url.split(/[?#]/)[0];

    if (path === '/products' || path.startsWith('/product/'))
        return '/products';
    if (path === '/checkout') return '';

    return NAV_LINKS.some((link) => link.href === path) ? path : '';
}

/** Tautan ke anchor: lompat di halaman yang sama, atau kunjungan Inertia. */
export function HashLink({
    href,
    className,
    children,
    onClick,
    ...rest
}: Readonly<{
    href: string;
    className?: string;
    children: ReactNode;
    onClick?: () => void;
    'aria-label'?: string;
}>) {
    const { url } = usePage();
    const [path, hash] = href.split('#');
    const samePage = url.split(/[?#]/)[0] === path;

    if (samePage && hash) {
        return (
            <a
                href={`#${hash}`}
                className={className}
                onClick={(event) => {
                    event.preventDefault();
                    onClick?.();
                    document
                        .getElementById(hash)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    history.replaceState(history.state, '', `${path}#${hash}`);
                }}
                {...rest}
            >
                {children}
            </a>
        );
    }

    return (
        <Link href={href} className={className} onClick={onClick} {...rest}>
            {children}
        </Link>
    );
}

export function Logo({ onClick }: Readonly<{ onClick?: () => void }>) {
    return (
        <Link
            className="logo"
            href="/"
            aria-label="Angga Jaya Grosir, beranda"
            onClick={onClick}
        >
            <span className="mark">
                <img src={logo} alt="" />
            </span>
            <span>
                Angga Jaya<small>Grosir</small>
            </span>
        </Link>
    );
}

/** Ubin kategori (dropdown Katalog, menu ponsel). */
export function CategoryLinks({ onClick }: Readonly<{ onClick?: () => void }>) {
    const categories = useNavCategories();

    return (
        <>
            {categories.map((category) => (
                <Link
                    key={category.title}
                    href={catalogUrl({ category: category.slug })}
                    onClick={onClick}
                >
                    <CategoryPhoto
                        slug={category.slug}
                        customUrl={category.imageUrl}
                    />
                    {category.title}
                </Link>
            ))}
        </>
    );
}

/** Daftar cabang (footer); `.locations > div`. */
export function BranchAddress({
    name,
    address,
    mapsUrl,
}: Readonly<{ name: string; address: string; mapsUrl: string | null }>) {
    return (
        <>
            <h3>{name}</h3>
            <p>{address}</p>
            {mapsUrl && (
                <a
                    className="more"
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Buka peta <Icon name="ArrowUpRight" />
                </a>
            )}
        </>
    );
}
