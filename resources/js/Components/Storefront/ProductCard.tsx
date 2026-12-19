import Icon from '@/Components/Storefront/Icon';
import { ImagePhoto } from '@/Components/Storefront/Photo';
import { useWishlistItems } from '@/hooks/useStoredList';
import { formatRupiah } from '@/lib/format';
import { toggleWishlist } from '@/lib/product';
import { productUrl, unitOf } from '@/lib/shop';
import type { ProductSummary } from '@/types/domain';
import { Link } from '@inertiajs/react';

/** "Rp78.000 <small>/ lusin</small>" */
export function PriceTag({
    price,
    unit,
}: Readonly<{ price: number; unit?: string | null }>) {
    return (
        <span className="price">
            {formatRupiah(price)} <small>/ {unitOf(unit)}</small>
        </span>
    );
}

/** Tombol hati; `aria-pressed` mengikuti isi wishlist di localStorage. */
export function FavoriteButton({
    product,
}: Readonly<{ product: ProductSummary }>) {
    const saved = useWishlistItems().some((item) => item.id === product.id);

    return (
        <button
            type="button"
            className="icon"
            aria-label={`Favorit ${product.name}`}
            aria-pressed={saved}
            onClick={() => toggleWishlist(product)}
        >
            <Icon name="Heart" />
        </button>
    );
}

/** Kartu produk (grid beranda, katalog, produk lainnya). */
export default function ProductCard({
    product,
    favorite = true,
}: Readonly<{ product: ProductSummary; favorite?: boolean }>) {
    const badge = product.highlightBadge;

    return (
        <article>
            <Link className="card" href={productUrl(product.slug)}>
                <ImagePhoto src={product.image} alt={product.name} />
                <strong>{product.name}</strong>
                <PriceTag price={product.minPrice} unit={product.unitLabel} />
            </Link>
            {badge === 'TERLARIS' && <span className="tag">TERLARIS</span>}
            {badge === 'BARU' && <span className="tag new">BARU</span>}
            {favorite && <FavoriteButton product={product} />}
        </article>
    );
}
