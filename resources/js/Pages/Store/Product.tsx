import AddedToCartModal, {
    type AddedToCartInfo,
} from '@/Components/Storefront/AddedToCartModal';
import Icon from '@/Components/Storefront/Icon';
import { ImagePhoto } from '@/Components/Storefront/Photo';
import PhotoViewer from '@/Components/Storefront/PhotoViewer';
import { FavoriteButton, PriceTag } from '@/Components/Storefront/ProductCard';
import { usePanels } from '@/Components/Storefront/panels';
import { storeLayout } from '@/Layouts/StoreLayout';
import { formatRupiah } from '@/lib/format';
import { addLinesToCart, variantLabelOf } from '@/lib/product';
import { catalogUrl, formatQtyUnit, productUrl, unitOf } from '@/lib/shop';
import { useWhatsapp } from '@/lib/whatsapp';
import type {
    CartItem,
    ProductDetail,
    ProductDetailPageProps,
} from '@/types/domain';
import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useRef, useState } from 'react';

const MAX_QTY = 999;

interface SizeOption {
    /** Label yang dikirim ke server untuk mencocokkan harga ("Default" bila tanpa varian). */
    label: string;
    /** Label yang tampil di tabel. */
    display: string;
    price: number;
    available: boolean;
}

/**
 * Stok hanya dianggap dikelola bila ada varian yang stoknya diisi (> 0).
 * Data produksi umumnya berstok 0 di semua varian (stok dicek admin via
 * WhatsApp), jadi produk seperti itu tetap bisa dipesan.
 */
function tracksStock(product: ProductDetail): boolean {
    return product.variants.some((variant) => Number(variant.stock ?? 0) > 0);
}

function sizeOptions(product: ProductDetail, unit: string): SizeOption[] {
    const tracked = tracksStock(product);
    const options = product.variants.map((variant) => {
        const label = variantLabelOf(product, variant);

        return {
            label,
            display: label === 'Default' ? `Per ${unit}` : label,
            price: Number(variant.price),
            available: !tracked || Number(variant.stock ?? 0) > 0,
        };
    });

    return options.length
        ? options
        : [
              {
                  label: 'Default',
                  display: `Per ${unit}`,
                  price: Number(product.minPrice),
                  available: true,
              },
          ];
}

/** Isi panel "Panduan ukuran": tabel dari admin, atau ajakan tanya admin. */
function SizeGuide({
    product,
    askUrl,
}: Readonly<{ product: ProductDetail; askUrl: string }>) {
    const guide = product.sizeGuide;
    const rows = guide?.rows?.filter((row) => row.label) ?? [];

    return (
        <>
            <p className="muted">{product.name}</p>
            {rows.length > 0 && guide && (
                <div className="measure">
                    {rows.map((row) => (
                        <div className="row" key={row.label}>
                            <b>{row.label}</b>
                            <span>
                                {guide.columns
                                    .map((column, i) =>
                                        row.values[i]
                                            ? `${column} ${row.values[i]}`.trim()
                                            : '',
                                    )
                                    .filter(Boolean)
                                    .join(' · ')}
                            </span>
                        </div>
                    ))}
                </div>
            )}
            <p className="note">
                {rows.length
                    ? 'Ukuran dapat sedikit berbeda antarwarna. Tanyakan kepada admin bila ragu sebelum memesan.'
                    : 'Panduan ukuran untuk produk ini belum tersedia. Tanyakan ukuran kepada admin sebelum memesan.'}
            </p>
            <a
                className="btn primary"
                href={askUrl}
                target="_blank"
                rel="noopener noreferrer"
            >
                <Icon name="Wa" /> Tanya admin
            </a>
        </>
    );
}

function Gallery({ product }: Readonly<{ product: ProductDetail }>) {
    const photos = useMemo(() => {
        const list = (
            product.images.length ? product.images : [product.image]
        ).filter((src): src is string => Boolean(src));

        return list.length ? list : [null];
    }, [product.images, product.image]);
    const [index, setIndex] = useState(0);
    const [viewing, setViewing] = useState(false);
    const touchStart = useRef(0);
    const select = (next: number) =>
        setIndex((next + photos.length) % photos.length);

    return (
        <div className="gallery">
            <button
                type="button"
                id="fullPhoto"
                aria-label={`Perbesar foto ${product.name}`}
                onClick={() => setViewing(true)}
                onTouchStart={(event) => {
                    touchStart.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                    const dx =
                        event.changedTouches[0].clientX - touchStart.current;
                    if (Math.abs(dx) > 45) {
                        event.preventDefault();
                        select(index + (dx < 0 ? 1 : -1));
                    }
                }}
            >
                <ImagePhoto src={photos[index]} alt={product.name} eager />
                <span>
                    <Icon name="Search" />
                </span>
            </button>
            <div className="previews">
                {photos.map((src, i) => (
                    <button
                        type="button"
                        key={`${src ?? 'kosong'}-${i}`}
                        aria-label={`Pilih foto ${i + 1}`}
                        aria-pressed={index === i}
                        onClick={() => select(i)}
                    >
                        <ImagePhoto src={src} alt="" />
                    </button>
                ))}
                <small>
                    Foto {index + 1} / {photos.length}
                </small>
            </div>
            <PhotoViewer
                name={product.name}
                photos={photos}
                index={index}
                open={viewing}
                onIndex={setIndex}
                onClose={() => setViewing(false)}
            />
        </div>
    );
}

function Buy({ product }: Readonly<{ product: ProductDetail }>) {
    const panels = usePanels();
    const wa = useWhatsapp();
    const unit = unitOf(product.unitLabel);
    const minimum = Math.max(1, Number(product.minOrderQty || 1));
    const sizes = useMemo(() => sizeOptions(product, unit), [product, unit]);
    const [quantities, setQuantities] = useState<number[]>(() =>
        sizes.map(() => 0),
    );
    // Teks input saat diketik (kosong = belum diisi), dirapikan saat blur.
    const [drafts, setDrafts] = useState<(string | null)[]>(() =>
        sizes.map(() => null),
    );
    const [added, setAdded] = useState<AddedToCartInfo | null>(null);
    const askUrl = wa.link(
        `Halo Admin Angga Jaya, saya ingin tanya ukuran dan stok ${product.name}.`,
    );

    const setQuantity = (i: number, value: number) => {
        setQuantities((list) => list.map((qty, n) => (n === i ? value : qty)));
        setDrafts((list) => list.map((draft, n) => (n === i ? null : draft)));
    };
    /** Aturan pemilik: 0 → minimum, dan di bawah minimum kembali ke 0. */
    const normalize = (value: number, previous: number) => {
        const qty = Math.min(MAX_QTY, Math.max(0, Math.floor(value) || 0));

        if (qty === 0 || qty >= minimum) return qty;

        return qty > previous ? minimum : 0;
    };
    const step = (i: number, delta: number) =>
        setQuantity(i, normalize(quantities[i] + delta, quantities[i]));

    const count = quantities.reduce((sum, qty) => sum + qty, 0);
    const total = quantities.reduce(
        (sum, qty, i) => sum + qty * sizes[i].price,
        0,
    );
    const prices = sizes.map((size) => size.price);
    const low = Math.min(...prices);
    const high = Math.max(...prices);

    const addOrder = (direct: boolean) => {
        const lines: CartItem[] = sizes.flatMap((size, i) =>
            quantities[i] > 0
                ? [
                      {
                          id: product.id,
                          name: product.name,
                          variantLabel: size.label,
                          pack: product.unitLabel,
                          minQuantity: minimum,
                          price: size.price,
                          quantity: quantities[i],
                          image: product.image,
                          slug: product.slug,
                          categoryName: product.category?.name,
                      },
                  ]
                : [],
        );

        if (!lines.length) return;

        addLinesToCart(lines);
        setQuantities(sizes.map(() => 0));
        setDrafts(sizes.map(() => null));

        if (direct) router.visit('/checkout');
        else
            setAdded({
                productName: product.name,
                quantity: count,
                unit,
            });
    };

    return (
        <div className="buy">
            <div className="row">
                <p className="kicker">{product.category?.name}</p>
                <FavoriteButton product={product} />
            </div>
            <div className="productTitleRow">
                <h1>{product.name}</h1>
                {product.isBestSeller && (
                    <span className="bestSellerBadge">BEST SELLER</span>
                )}
            </div>
            {tracksStock(product) && (
                <div className="availability">Stok tersedia</div>
            )}
            <div className="unit">
                {formatRupiah(low)}
                {high > low ? ` – ${formatRupiah(high)}` : ''}{' '}
                <small>/ {unit}</small>
            </div>
            {product.description && <p>{product.description}</p>}
            <div className="row sizeHeading">
                <h3>Pesan per ukuran</h3>
                <button
                    type="button"
                    className="more"
                    id="guideSize"
                    onClick={() =>
                        panels.open({
                            title: 'Panduan ukuran',
                            body: (
                                <SizeGuide product={product} askUrl={askUrl} />
                            ),
                        })
                    }
                >
                    Panduan ukuran <Icon name="ArrowUpRight" />
                </button>
            </div>
            <div id="qty">
                <div className="sizeRow captions">
                    <span>Ukuran</span>
                    <span>Harga / {unit}</span>
                    <span>Jumlah ({unit})</span>
                    <span>Subtotal</span>
                </div>
                {sizes.map((size, i) => {
                    const qty = quantities[i];

                    return (
                        <div
                            className={qty > 0 ? 'sizeRow picked' : 'sizeRow'}
                            key={size.label}
                        >
                            <strong>{size.display}</strong>
                            <span>{formatRupiah(size.price)}</span>
                            <div className="quantity">
                                <button
                                    type="button"
                                    className="icon"
                                    aria-label={`Kurangi jumlah ${size.display}`}
                                    disabled={!qty}
                                    onClick={() => step(i, -1)}
                                >
                                    <Icon name="Minus" />
                                </button>
                                <input
                                    type="number"
                                    value={drafts[i] ?? String(qty)}
                                    aria-label={`Jumlah ${unit} ${size.display}`}
                                    min={0}
                                    max={MAX_QTY}
                                    inputMode="numeric"
                                    disabled={!size.available}
                                    onFocus={(event) => event.target.select()}
                                    onChange={(event) => {
                                        const text = event.target.value;
                                        const value = Math.min(
                                            MAX_QTY,
                                            Math.max(
                                                0,
                                                Math.floor(Number(text)) || 0,
                                            ),
                                        );
                                        setQuantities((list) =>
                                            list.map((old, n) =>
                                                n === i ? value : old,
                                            ),
                                        );
                                        setDrafts((list) =>
                                            list.map((old, n) =>
                                                n === i
                                                    ? text === ''
                                                        ? ''
                                                        : String(value)
                                                    : old,
                                            ),
                                        );
                                    }}
                                    onBlur={() =>
                                        setQuantity(i, normalize(qty, 0))
                                    }
                                />
                                <button
                                    type="button"
                                    className="icon"
                                    aria-label={`Tambah jumlah ${size.display}`}
                                    disabled={!size.available || qty >= MAX_QTY}
                                    onClick={() => step(i, 1)}
                                >
                                    <Icon name="Plus" />
                                </button>
                            </div>
                            <b>
                                {qty
                                    ? formatRupiah(qty * size.price)
                                    : size.available
                                      ? '–'
                                      : 'Habis'}
                            </b>
                        </div>
                    );
                })}
            </div>
            <div className="orderBar">
                <div className="row">
                    <span id="units">
                        {count
                            ? `Subtotal · ${formatQtyUnit(count, product.unitLabel)}`
                            : `Pilih minimal ${formatQtyUnit(minimum, product.unitLabel)}`}
                    </span>
                    <strong id="total" aria-live="polite">
                        {formatRupiah(total)}
                    </strong>
                </div>
                <div className="row">
                    <button
                        type="button"
                        id="add"
                        className="btn primary"
                        disabled={!count}
                        onClick={() => addOrder(false)}
                    >
                        <Icon name="ShoppingBag" />
                        Tambah ke keranjang
                    </button>
                    <button
                        type="button"
                        className="btn outline"
                        id="buyNow"
                        disabled={!count}
                        onClick={() => addOrder(true)}
                    >
                        Pesan via WhatsApp
                    </button>
                </div>
            </div>
            <a
                className="ask"
                target="_blank"
                rel="noopener noreferrer"
                href={askUrl}
            >
                <Icon name="Wa" />
                Tanya stok dan warna ke admin
            </a>
            <AddedToCartModal
                info={added}
                onContinue={() => setAdded(null)}
                onViewCart={() => {
                    setAdded(null);
                    panels.open('cart');
                }}
            />
        </div>
    );
}

export default function Product({
    product,
    related,
}: Readonly<ProductDetailPageProps>) {
    return (
        <section className="wrap subpage" id="detailPage" data-view="detail">
            <Head title={product.name} />
            <div className="trail">
                <Link href="/">Beranda</Link>
                <Icon name="ChevronRight" />
                <Link href="/products">Katalog</Link>
                {product.category && (
                    <>
                        <Icon name="ChevronRight" />
                        <Link
                            href={catalogUrl({
                                category: product.category.slug,
                            })}
                        >
                            {product.category.name}
                        </Link>
                    </>
                )}
            </div>
            {/* key: stepper dan galeri kembali ke awal saat pindah produk. */}
            <div className="product-layout" key={product.id}>
                <Gallery product={product} />
                <Buy product={product} />
            </div>
            <div className="benefits">
                <Icon name="PackageCheck" />
                Harga grosir per kemasan <span></span>
                <Icon name="Truck" />
                Kirim lewat kargo pilihan <span></span>
                <Icon name="Wa" />
                Konfirmasi stok via WhatsApp
            </div>
            {related.length > 0 && (
                <>
                    <div className="title">
                        <h2>Produk lainnya</h2>
                        <Link className="more" href="/products">
                            Lihat katalog <Icon name="ArrowRight" />
                        </Link>
                    </div>
                    <div className="related">
                        {related.map((item) => (
                            <Link
                                className="card"
                                key={item.id}
                                href={productUrl(item.slug)}
                            >
                                <ImagePhoto src={item.image} alt={item.name} />
                                <strong>{item.name}</strong>
                                <PriceTag
                                    price={item.minPrice}
                                    unit={item.unitLabel}
                                />
                            </Link>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

Product.layout = storeLayout;
