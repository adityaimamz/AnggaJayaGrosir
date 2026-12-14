import ImageLightbox from '@/Components/ImageLightbox';
import Breadcrumb from '@/Components/store/Breadcrumb';
import ProductCard from '@/Components/store/ProductCard';
import Stepper from '@/Components/store/Stepper';
import { useWishlistItems } from '@/hooks/useStoredList';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatRupiah } from '@/lib/format';
import { addLinesToCart, toggleWishlist, variantLabelOf } from '@/lib/product';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { CartItem, ProductDetailPageProps } from '@/types/domain';
import { notifySuccess } from '@/utils/notify';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Row {
    label: string;
    price: number;
}

export default function ProductDetail({
    product,
    related,
}: Readonly<ProductDetailPageProps>) {
    const whatsapp = useWhatsapp();
    const unit = product.unitLabel || 'Lusin';
    const minQty = Math.max(1, Number(product.minOrderQty || 1));
    const categoryHref = product.category
        ? `/products?category=${encodeURIComponent(product.category.slug)}`
        : '/products';

    // Satu baris per varian (ukuran, atau "Ukuran / Warna" bila 2 tipe).
    const rows = useMemo<Row[]>(() => {
        const seen = new Set<string>();
        const list: Row[] = [];

        for (const variant of product.variants ?? []) {
            const label = variantLabelOf(product, variant);
            if (seen.has(label)) continue;
            seen.add(label);
            list.push({
                label,
                price: Number(variant.price ?? product.minPrice),
            });
        }

        return list.length > 0
            ? list
            : [{ label: 'Default', price: Number(product.minPrice) }];
    }, [product]);

    const [qty, setQty] = useState<Record<string, number>>(() =>
        // Satu varian: langsung isi jumlah minimal agar bisa langsung pesan.
        rows.length === 1 ? { [rows[0].label]: minQty } : {},
    );
    const [lightbox, setLightbox] = useState<string | null>(null);
    const wishlisted = useWishlistItems().some(
        (item) => item.id === product.id,
    );

    const quantityOf = (label: string) => qty[label] ?? 0;
    // Dari 0 langsung ke jumlah minimal; di bawah minimal kembali ke 0.
    const increase = (label: string) =>
        setQty((current) => ({
            ...current,
            [label]: (current[label] ?? 0) === 0 ? minQty : current[label] + 1,
        }));
    const decrease = (label: string) =>
        setQty((current) => {
            const value = current[label] ?? 0;
            return { ...current, [label]: value <= minQty ? 0 : value - 1 };
        });

    const picked = rows.filter((row) => quantityOf(row.label) > 0);
    const totalQty = picked.reduce(
        (sum, row) => sum + quantityOf(row.label),
        0,
    );
    const total = picked.reduce(
        (sum, row) => sum + row.price * quantityOf(row.label),
        0,
    );
    const showSizes = !(rows.length === 1 && rows[0].label === 'Default');

    const images = (product.images?.length ? product.images : [product.image])
        .filter((image): image is string => Boolean(image))
        .slice(0, 5);

    const addPicked = (): boolean => {
        if (picked.length === 0) return false;

        const lines: CartItem[] = picked.map((row) => ({
            id: product.id,
            name: product.name,
            slug: product.slug,
            categoryName: product.category?.name,
            variantLabel: row.label,
            pack: unit,
            minQuantity: minQty,
            price: row.price,
            quantity: quantityOf(row.label),
            image: product.image,
        }));

        addLinesToCart(lines);
        setQty(rows.length === 1 ? { [rows[0].label]: minQty } : {});
        return true;
    };

    const handleAdd = () => {
        if (addPicked()) {
            notifySuccess(
                picked.length > 1
                    ? `${picked.length} ukuran masuk keranjang.`
                    : 'Masuk keranjang.',
            );
        }
    };

    const handleOrder = () => {
        if (addPicked()) {
            router.visit('/cart');
        }
    };

    const handleWishlist = () => {
        const saved = toggleWishlist(product);
        notifySuccess(
            saved ? 'Tersimpan di wishlist.' : 'Dihapus dari wishlist.',
        );
    };

    const askText = `Halo Admin Angga Jaya, saya mau tanya artikel ${product.name}: ${globalThis.location?.href ?? ''}`;

    const summary = (
        <>
            {picked.length > 0 ? (
                <div className="tabular-nums">
                    <ul className="text-[15px]">
                        {picked.map((row) => (
                            <li
                                key={row.label}
                                className="border-line flex justify-between gap-3 border-t py-2.5"
                            >
                                <span>
                                    {showSizes && (
                                        <>
                                            Ukuran <strong>{row.label}</strong>{' '}
                                            ×{' '}
                                        </>
                                    )}
                                    {quantityOf(row.label)} {unit.toLowerCase()}
                                </span>
                                <span className="font-semibold">
                                    {formatRupiah(
                                        row.price * quantityOf(row.label),
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-ink flex items-baseline justify-between border-t pt-3.5">
                        <span className="font-bold">
                            {totalQty} {unit.toLowerCase()}
                        </span>
                        <strong className="heading-tight text-[32px]">
                            {formatRupiah(total)}
                        </strong>
                    </div>
                </div>
            ) : (
                <p className="bg-paper text-ink-soft rounded-xl p-4 text-[15px] leading-relaxed">
                    Isi jumlah minimal {minQty} {unit.toLowerCase()} di salah
                    satu {showSizes ? 'ukuran' : 'baris'}.
                </p>
            )}
        </>
    );

    return (
        <PublicLayout mobileBarSpace>
            <Head title={product.name} />
            <div className="page-wrap pt-6 pb-16 md:pt-8 lg:pb-28">
                <Breadcrumb
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Katalog', href: '/products' },
                        ...(product.category
                            ? [
                                  {
                                      label: product.category.name,
                                      href: categoryHref,
                                  },
                              ]
                            : []),
                        { label: product.name },
                    ]}
                />

                {/* Galeri: 2 foto berdampingan, 3–5 foto bisa digeser. */}
                {images.length > 0 && (
                    <>
                        <div
                            className={cn(
                                'hide-scrollbar -mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mx-0 md:mt-6 md:gap-4 md:px-0',
                            )}
                        >
                            {images.map((image, index) => (
                                <button
                                    key={image}
                                    type="button"
                                    onClick={() => setLightbox(image)}
                                    aria-label={`Perbesar foto ${index + 1}`}
                                    className={cn(
                                        'bg-tile aspect-[5/4] flex-none cursor-zoom-in snap-start overflow-hidden rounded-2xl md:rounded-[18px]',
                                        images.length === 1
                                            ? 'w-full md:w-[calc(50%-8px)]'
                                            : 'w-[85%] md:w-[calc(50%-8px)]',
                                    )}
                                >
                                    <img
                                        src={image}
                                        alt={`${product.name} foto ${index + 1}`}
                                        className="size-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-muted mt-2.5 text-[13px] tabular-nums">
                            {images.length} foto · ketuk untuk memperbesar
                            {images.length > 2 && ', geser untuk foto lain'}
                        </p>
                    </>
                )}

                <div className="mt-8 grid items-start gap-12 md:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
                    <div className="min-w-0">
                        <p className="text-muted text-[15px]">
                            {product.category && (
                                <Link
                                    href={categoryHref}
                                    className="text-brand-ink hover:text-brand-hover font-semibold"
                                >
                                    {product.category.name}
                                </Link>
                            )}
                            {product.brand && (
                                <>
                                    {' '}
                                    · Merek{' '}
                                    {product.brand.keterangan ||
                                        product.brand.kode}
                                </>
                            )}
                        </p>
                        <h1 className="heading-tight mt-2.5 text-[34px] md:text-[56px]">
                            {product.name}
                        </h1>
                        <p className="mt-3.5 flex items-center gap-2 text-[15px] font-semibold">
                            <span
                                className={cn(
                                    'size-2 rounded-full',
                                    product.totalStock > 0
                                        ? 'bg-wa'
                                        : 'bg-slate-400',
                                )}
                            />
                            <span
                                className={
                                    product.totalStock > 0
                                        ? 'text-green-800'
                                        : 'text-ink-soft'
                                }
                            >
                                {product.totalStock > 0
                                    ? 'Stok tersedia'
                                    : 'Stok sedang kosong, tanyakan ke admin'}
                            </span>
                        </p>
                        {product.description && (
                            <p className="text-ink-soft mt-4 max-w-[620px] text-[17px] leading-relaxed whitespace-pre-line md:text-lg">
                                {product.description}
                            </p>
                        )}

                        <section className="mt-10 md:mt-11">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <h2 className="heading-tight text-2xl md:text-[28px]">
                                    {showSizes
                                        ? 'Pesan per ukuran'
                                        : 'Jumlah pesanan'}
                                </h2>
                                <span className="text-muted text-sm">
                                    {showSizes &&
                                        'Isi beberapa ukuran sekaligus · '}
                                    Minimal {minQty} {unit.toLowerCase()}
                                </span>
                            </div>
                            <table className="mt-4 w-full border-collapse text-base tabular-nums">
                                <thead>
                                    <tr className="border-ink text-muted border-b text-left text-[13px] font-semibold">
                                        {showSizes && (
                                            <th className="pr-3 pb-3">
                                                Ukuran
                                            </th>
                                        )}
                                        <th className="px-3 pb-3 max-sm:hidden">
                                            Harga / {unit}
                                        </th>
                                        <th className="px-3 pb-3">
                                            Jumlah ({unit.toLowerCase()})
                                        </th>
                                        <th className="pb-3 pl-3 text-right">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((row) => {
                                        const value = quantityOf(row.label);

                                        return (
                                            <tr
                                                key={row.label}
                                                className={cn(
                                                    'border-line border-b align-middle',
                                                    value > 0 && 'bg-[#fff7f4]',
                                                )}
                                            >
                                                {showSizes && (
                                                    <td className="py-3.5 pr-3 pl-1">
                                                        <span className="text-lg font-extrabold">
                                                            {row.label}
                                                        </span>
                                                        <span className="text-ink-soft block text-sm font-semibold sm:hidden">
                                                            {formatRupiah(
                                                                row.price,
                                                            )}
                                                        </span>
                                                    </td>
                                                )}
                                                <td className="px-3 py-3.5 font-bold max-sm:hidden">
                                                    {formatRupiah(row.price)}
                                                </td>
                                                <td className="px-3 py-3.5">
                                                    <Stepper
                                                        value={value}
                                                        size="lg"
                                                        label={
                                                            showSizes
                                                                ? `ukuran ${row.label}`
                                                                : 'jumlah'
                                                        }
                                                        canDecrease={value > 0}
                                                        onDecrease={() =>
                                                            decrease(row.label)
                                                        }
                                                        onIncrease={() =>
                                                            increase(row.label)
                                                        }
                                                    />
                                                </td>
                                                <td
                                                    className={cn(
                                                        'py-3.5 pl-3 text-right font-bold whitespace-nowrap',
                                                        value === 0 &&
                                                            'text-slate-400',
                                                    )}
                                                >
                                                    {value > 0
                                                        ? formatRupiah(
                                                              row.price * value,
                                                          )
                                                        : '–'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            <div className="mt-6 lg:hidden">{summary}</div>
                        </section>

                        <section className="mt-14 grid gap-10 md:mt-16 md:grid-cols-2">
                            <div>
                                <h2 className="heading-tight text-2xl">
                                    Detail produk
                                </h2>
                                <dl className="mt-3.5 text-[15px]">
                                    {[
                                        [
                                            'Merek',
                                            product.brand?.keterangan ||
                                                product.brand?.kode,
                                        ],
                                        ['Kategori', product.category?.name],
                                        [
                                            'Ukuran',
                                            showSizes
                                                ? rows
                                                      .map((row) => row.label)
                                                      .join(', ')
                                                : null,
                                        ],
                                        ['Satuan', unit],
                                        [
                                            'Minimal order',
                                            `${minQty} ${unit.toLowerCase()}`,
                                        ],
                                    ]
                                        .filter(
                                            (
                                                entry,
                                            ): entry is [string, string] =>
                                                Boolean(entry[1]),
                                        )
                                        .map(([label, value], index, list) => (
                                            <div
                                                key={label}
                                                className={cn(
                                                    'grid grid-cols-[130px_minmax(0,1fr)] border-t py-3',
                                                    index === 0
                                                        ? 'border-ink'
                                                        : 'border-line',
                                                    index === list.length - 1 &&
                                                        'border-line border-b',
                                                )}
                                            >
                                                <dt className="text-muted">
                                                    {label}
                                                </dt>
                                                <dd className="font-semibold">
                                                    {value}
                                                </dd>
                                            </div>
                                        ))}
                                </dl>
                                {product.features?.length > 0 && (
                                    <ul className="mt-6 space-y-3 text-[15px]">
                                        {product.features.map(
                                            (feature, index) => (
                                                <li key={feature}>
                                                    <strong className="block">
                                                        {feature}
                                                    </strong>
                                                    {product
                                                        .featureDescriptions?.[
                                                        index
                                                    ] && (
                                                        <span className="text-ink-soft">
                                                            {
                                                                product
                                                                    .featureDescriptions[
                                                                    index
                                                                ]
                                                            }
                                                        </span>
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                            </div>
                            <div>
                                <h2 className="heading-tight text-2xl">
                                    Panduan ukuran
                                </h2>
                                {product.sizeGuide &&
                                product.sizeGuide.rows.length > 0 ? (
                                    <div className="mt-3.5 overflow-x-auto">
                                        <table className="border-ink w-full border-collapse border-t text-[15px] tabular-nums">
                                            <thead>
                                                <tr className="text-muted text-left text-[13px]">
                                                    <th className="border-line border-b p-3 pl-0 font-semibold">
                                                        Ukuran
                                                    </th>
                                                    {product.sizeGuide.columns.map(
                                                        (column) => (
                                                            <th
                                                                key={column}
                                                                className="border-line border-b p-3 font-semibold"
                                                            >
                                                                {column}
                                                            </th>
                                                        ),
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {product.sizeGuide.rows.map(
                                                    (row) => (
                                                        <tr key={row.label}>
                                                            <td className="border-line border-b p-3 pl-0 font-extrabold">
                                                                {row.label}
                                                            </td>
                                                            {row.values.map(
                                                                (
                                                                    value,
                                                                    index,
                                                                ) => (
                                                                    <td
                                                                        key={`${row.label}-${index}`}
                                                                        className="border-line border-b p-3"
                                                                    >
                                                                        {value}
                                                                    </td>
                                                                ),
                                                            )}
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="bg-paper text-ink-soft mt-3.5 rounded-xl p-4 text-[15px] leading-relaxed">
                                        Panduan ukuran belum diisi untuk artikel
                                        ini. Tanyakan ukuran ke admin lewat
                                        WhatsApp.
                                    </p>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Ringkasan menempel (desktop) */}
                    <aside className="border-line sticky top-[100px] hidden flex-col gap-[18px] rounded-[18px] border p-7 lg:flex">
                        <h2 className="heading-tight text-[22px]">
                            Ringkasan pesanan
                        </h2>
                        {summary}
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={picked.length === 0}
                            className={cn(btn.ink, 'h-14 text-base')}
                        >
                            <ShoppingBag
                                className="size-5"
                                aria-hidden="true"
                            />
                            Tambah ke keranjang
                        </button>
                        <button
                            type="button"
                            onClick={handleOrder}
                            disabled={picked.length === 0}
                            className={cn(btn.wa, 'h-14 text-base')}
                        >
                            <MessageCircle
                                className="size-5"
                                aria-hidden="true"
                            />
                            Pesan via WhatsApp
                        </button>
                        <button
                            type="button"
                            onClick={handleWishlist}
                            aria-pressed={wishlisted}
                            className={cn(
                                'flex h-12 items-center justify-center gap-2 text-[15px] font-semibold',
                                wishlisted ? 'text-brand-ink' : 'text-ink',
                            )}
                        >
                            <Heart
                                className={cn(
                                    'size-5',
                                    wishlisted && 'fill-current',
                                )}
                                aria-hidden="true"
                            />
                            {wishlisted
                                ? 'Tersimpan di wishlist'
                                : 'Simpan ke wishlist'}
                        </button>
                        <p className="text-muted text-[13px] leading-normal">
                            Tiap ukuran masuk keranjang sebagai baris sendiri.
                            Stok dikonfirmasi admin lewat WhatsApp.{' '}
                            <a
                                href={whatsapp.link(askText)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ink font-semibold underline"
                            >
                                Tanya admin
                            </a>
                        </p>
                    </aside>
                </div>

                {related.length > 0 && (
                    <section className="mt-20 md:mt-28">
                        <div className="border-ink flex items-end justify-between gap-6 border-b pb-5">
                            <h2 className="heading-tight text-[28px] md:text-4xl">
                                Dari rak yang sama
                            </h2>
                            {product.category && (
                                <Link
                                    href={categoryHref}
                                    className="hover:text-brand-hover inline-flex h-11 items-center gap-1.5 font-bold max-sm:text-sm"
                                >
                                    <span className="max-sm:hidden">Semua</span>{' '}
                                    {product.category.name}
                                    <ChevronRight
                                        className="size-[18px]"
                                        aria-hidden="true"
                                    />
                                </Link>
                            )}
                        </div>
                        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-8 md:grid-cols-4 md:gap-7">
                            {related.map((item) => (
                                <ProductCard key={item.id} product={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* Bar aksi menempel (mobile) */}
            <div className="border-line fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
                <button
                    type="button"
                    onClick={handleWishlist}
                    aria-pressed={wishlisted}
                    aria-label={
                        wishlisted
                            ? 'Hapus dari wishlist'
                            : 'Simpan ke wishlist'
                    }
                    className={cn(
                        'border-line-strong flex size-[52px] flex-none items-center justify-center rounded-xl border',
                        wishlisted && 'text-brand-ink',
                    )}
                >
                    <Heart
                        className={cn('size-5', wishlisted && 'fill-current')}
                        aria-hidden="true"
                    />
                </button>
                <button
                    type="button"
                    onClick={handleAdd}
                    disabled={picked.length === 0}
                    className={cn(
                        btn.ink,
                        'h-[52px] flex-1 px-3 text-[15px] tabular-nums',
                    )}
                >
                    {picked.length > 0
                        ? `Tambah · ${formatRupiah(total)}`
                        : 'Tambah'}
                </button>
                <button
                    type="button"
                    onClick={handleOrder}
                    disabled={picked.length === 0}
                    aria-label="Pesan via WhatsApp"
                    className={cn(btn.wa, 'size-[52px] flex-none')}
                >
                    <MessageCircle className="size-5" aria-hidden="true" />
                </button>
            </div>

            <ImageLightbox
                src={lightbox}
                alt={product.name}
                isOpen={lightbox !== null}
                onClose={() => setLightbox(null)}
            />
        </PublicLayout>
    );
}
