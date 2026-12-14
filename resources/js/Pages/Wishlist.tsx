import Breadcrumb from '@/Components/store/Breadcrumb';
import ConfirmDialog from '@/Components/ui/confirm-dialog';
import { useWishlistItems } from '@/hooks/useStoredList';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatRupiah } from '@/lib/format';
import { writeWishlist } from '@/lib/storage';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import type { WishlistItem } from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';

const COLUMNS = 4;

/** Satu kolom per artikel; baris = atribut yang dibandingkan. */
const ROWS: { label: string; render: (item: WishlistItem) => ReactNode }[] = [
    { label: 'Kategori', render: (item) => item.categoryName || '–' },
    { label: 'Kemasan', render: (item) => item.unitLabel ?? '–' },
    {
        label: 'Harga',
        render: (item) => (
            <strong className="font-extrabold tabular-nums">
                {formatRupiah(item.minPrice)}
                {item.unitLabel && (
                    <span className="text-muted font-normal">
                        {' '}
                        / {item.unitLabel}
                    </span>
                )}
            </strong>
        ),
    },
    {
        label: 'Ukuran',
        render: (item) =>
            item.sizes && item.sizes.length > 0 ? item.sizes.join(', ') : '–',
    },
];

export default function Wishlist() {
    const items = useWishlistItems();
    const [removeTarget, setRemoveTarget] = useState<WishlistItem | null>(null);
    const slots = Math.max(0, COLUMNS - items.length);
    const columnCount = items.length + slots;

    const remove = () => {
        if (!removeTarget) return;
        writeWishlist(items.filter((item) => item.id !== removeTarget.id));
        setRemoveTarget(null);
    };

    const grid = {
        gridTemplateColumns: `140px repeat(${columnCount}, minmax(180px, 1fr))`,
    };

    return (
        <PublicLayout>
            <Head title="Wishlist" />
            <div className="page-wrap pt-8 pb-20 md:pt-12 md:pb-28">
                <Breadcrumb
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Wishlist' },
                    ]}
                />
                <div className="border-ink mt-3 flex flex-wrap items-end justify-between gap-4 border-b pb-6 md:pb-8">
                    <div>
                        <h1 className="heading-tight text-[40px] md:text-6xl">
                            Bandingkan sebelum kulak
                        </h1>
                        <p className="text-ink-soft mt-3.5 max-w-[640px] text-[17px] leading-relaxed md:text-lg">
                            Artikel yang Anda simpan, berdampingan. Tersimpan di
                            perangkat ini, tanpa akun.
                        </p>
                    </div>
                    {items.length > 0 && (
                        <span className="text-muted text-[15px] tabular-nums">
                            {items.length} artikel tersimpan
                        </span>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="border-line grid items-center gap-6 border-b py-12 md:grid-cols-[minmax(0,1fr)_auto] md:py-14">
                        <div>
                            <h2 className="heading-tight text-[26px] md:text-[30px]">
                                Wishlist masih kosong
                            </h2>
                            <p className="text-ink-soft mt-2.5 text-[17px] leading-relaxed">
                                Tekan &ldquo;Simpan ke wishlist&rdquo; di
                                halaman produk untuk membandingkan artikel di
                                sini.
                            </p>
                        </div>
                        <Link
                            href="/products"
                            className={cn(btn.brand, 'h-[54px] px-6')}
                        >
                            Lihat katalog
                        </Link>
                    </div>
                ) : (
                    <>
                        <p className="text-muted mt-4 text-sm md:hidden">
                            Geser tabel ke samping untuk melihat semua kolom.
                        </p>
                        <div className="hide-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:mt-8 md:px-0">
                            <div
                                role="table"
                                aria-label="Bandingkan artikel"
                                className="grid min-w-max gap-x-6 md:min-w-0"
                                style={grid}
                            >
                                <div role="row" className="contents">
                                    <span
                                        role="columnheader"
                                        className="sr-only"
                                    >
                                        Atribut
                                    </span>
                                    {items.map((item) => (
                                        <div
                                            role="columnheader"
                                            key={item.id}
                                            className="flex flex-col gap-3 pb-4"
                                        >
                                            <Link
                                                href={`/product/${item.slug}`}
                                                className="group flex flex-col gap-3"
                                            >
                                                <div className="bg-tile aspect-square overflow-hidden rounded-[14px]">
                                                    {item.image && (
                                                        <img
                                                            src={item.image}
                                                            alt=""
                                                            loading="lazy"
                                                            className="size-full object-cover transition-transform duration-[350ms] group-hover:scale-[1.03]"
                                                        />
                                                    )}
                                                </div>
                                                <span className="group-hover:text-brand-hover text-[17px] leading-snug font-bold">
                                                    {item.name}
                                                </span>
                                            </Link>
                                        </div>
                                    ))}
                                    {Array.from(
                                        { length: slots },
                                        (_, index) => (
                                            <div
                                                role="columnheader"
                                                key={`slot-${index}`}
                                                className="pb-4"
                                            >
                                                <Link
                                                    href="/products"
                                                    className="border-line-strong text-muted hover:border-ink hover:text-ink flex aspect-square flex-col items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-dashed text-sm font-semibold"
                                                >
                                                    <Plus
                                                        className="size-6"
                                                        aria-hidden="true"
                                                    />
                                                    Tambah dari katalog
                                                </Link>
                                            </div>
                                        ),
                                    )}
                                </div>
                                {ROWS.map((row) => (
                                    <div
                                        role="row"
                                        key={row.label}
                                        className="contents"
                                    >
                                        <span
                                            role="rowheader"
                                            className="border-line text-muted border-t py-4 text-sm"
                                        >
                                            {row.label}
                                        </span>
                                        {items.map((item) => (
                                            <span
                                                role="cell"
                                                key={item.id}
                                                className="border-line border-t py-4 text-base"
                                            >
                                                {row.render(item)}
                                            </span>
                                        ))}
                                        {Array.from(
                                            { length: slots },
                                            (_, index) => (
                                                <span
                                                    role="cell"
                                                    key={`slot-${index}`}
                                                    className="border-line border-t"
                                                />
                                            ),
                                        )}
                                    </div>
                                ))}
                                <div role="row" className="contents">
                                    <span
                                        role="rowheader"
                                        className="border-ink border-t py-4"
                                    >
                                        <span className="sr-only">Aksi</span>
                                    </span>
                                    {items.map((item) => (
                                        <span
                                            role="cell"
                                            key={item.id}
                                            className="border-ink flex flex-wrap gap-2 border-t py-4"
                                        >
                                            <Link
                                                href={`/product/${item.slug}`}
                                                className={cn(
                                                    btn.ink,
                                                    'h-11 px-4 text-[15px]',
                                                )}
                                            >
                                                Pilih ukuran
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRemoveTarget(item)
                                                }
                                                aria-label={`Hapus ${item.name} dari wishlist`}
                                                className={cn(
                                                    btn.outline,
                                                    'size-11',
                                                )}
                                            >
                                                <Trash2
                                                    className="size-[18px]"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </span>
                                    ))}
                                    {Array.from(
                                        { length: slots },
                                        (_, index) => (
                                            <span
                                                role="cell"
                                                key={`slot-${index}`}
                                                className="border-ink border-t"
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                        <p className="text-muted mt-6 text-sm">
                            Harga yang tampil adalah harga termurah per kemasan.
                            Harga tiap ukuran ada di halaman produk.
                        </p>
                    </>
                )}
            </div>

            <ConfirmDialog
                open={removeTarget !== null}
                title="Hapus dari wishlist?"
                description={
                    removeTarget
                        ? `${removeTarget.name} akan dihapus dari wishlist.`
                        : undefined
                }
                confirmLabel="Hapus"
                cancelLabel="Batal"
                danger
                onCancel={() => setRemoveTarget(null)}
                onConfirm={remove}
            />
        </PublicLayout>
    );
}
