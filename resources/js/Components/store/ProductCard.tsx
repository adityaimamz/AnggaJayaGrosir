import { formatRupiah } from '@/lib/format';
import type { ProductSummary } from '@/types/domain';
import { getHighlightBadgeClassName } from '@/utils/productBadges';
import { Link } from '@inertiajs/react';

interface ProductCardProps {
    product: ProductSummary;
    /** Atribut `sizes` gambar untuk grid tempat kartu dipakai. */
    imageSizes?: string;
}

/**
 * Kartu produk A2: foto persegi tanpa bingkai (teks di foto tidak terpotong),
 * garis tipis, nama + satu harga termurah "/ Satuan". Tanpa harga coret.
 */
export default function ProductCard({
    product,
    imageSizes = '(min-width: 1024px) 300px, 50vw',
}: Readonly<ProductCardProps>) {
    return (
        <Link
            href={`/product/${product.slug}`}
            className="group flex flex-col gap-3 md:gap-3.5"
        >
            <div className="bg-tile relative aspect-square overflow-hidden rounded-[14px]">
                {product.image ? (
                    <img
                        src={product.image}
                        alt={product.name}
                        sizes={imageSizes}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-[350ms] ease-out group-hover:scale-[1.03]"
                    />
                ) : (
                    <div className="text-muted flex size-full items-center justify-center text-sm">
                        Belum ada foto
                    </div>
                )}
                {product.highlightBadge && (
                    <span
                        className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-[0.02em] md:top-3 md:left-3 md:text-xs ${getHighlightBadgeClassName(product.highlightBadge)}`}
                    >
                        {product.highlightBadge}
                    </span>
                )}
            </div>
            <div className="border-line grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 border-t md:gap-x-4">
                <span className="group-hover:text-brand-hover col-span-2 pt-2.5 text-[15px] leading-snug font-bold md:col-span-1 md:text-[17px]">
                    {product.name}
                </span>
                <strong className="col-span-2 font-extrabold whitespace-nowrap tabular-nums md:col-span-1 md:pt-2.5 md:text-lg">
                    {formatRupiah(product.minPrice)}
                    <span className="text-muted text-sm font-normal md:hidden">
                        {' '}
                        / {product.unitLabel}
                    </span>
                </strong>
                <span className="text-muted hidden text-sm md:block">
                    {product.category?.name}
                </span>
                <span className="text-muted hidden text-right text-sm md:block">
                    / {product.unitLabel}
                </span>
            </div>
        </Link>
    );
}
