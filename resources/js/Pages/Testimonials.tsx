import ImageLightbox from '@/Components/ImageLightbox';
import Breadcrumb from '@/Components/store/Breadcrumb';
import PublicLayout from '@/Layouts/PublicLayout';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type {
    ShipmentProofItem,
    TestimonialItem,
    TestimonialPageProps,
} from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import { MessageCircle, Quote } from 'lucide-react';
import { useMemo, useState } from 'react';

type Tab = 'semua' | 'ulasan' | 'foto';
type Tile =
    | { kind: 'ulasan'; item: TestimonialItem }
    | { kind: 'foto'; item: ShipmentProofItem };

const TABS: [Tab, string][] = [
    ['semua', 'Semua'],
    ['ulasan', 'Ulasan'],
    ['foto', 'Foto packing & kargo'],
];

function initials(name: string): string {
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function Testimonials({
    testimonials,
    shipmentProofs,
}: Readonly<TestimonialPageProps>) {
    const whatsapp = useWhatsapp();
    const [tab, setTab] = useState<Tab>('semua');
    const [zoom, setZoom] = useState<ShipmentProofItem | null>(null);

    // Satu dinding campuran: ulasan dan foto diselang-seling.
    const tiles = useMemo<Tile[]>(() => {
        const list: Tile[] = [];
        const max = Math.max(testimonials.length, shipmentProofs.length);
        for (let index = 0; index < max; index++) {
            if (testimonials[index])
                list.push({ kind: 'ulasan', item: testimonials[index] });
            if (shipmentProofs[index])
                list.push({ kind: 'foto', item: shipmentProofs[index] });
        }
        return list;
    }, [testimonials, shipmentProofs]);

    const visible = tiles.filter(
        (tile) => tab === 'semua' || tile.kind === tab,
    );
    const empty = tiles.length === 0;

    return (
        <PublicLayout>
            <Head title="Testimoni" />
            <div className="page-wrap pt-8 pb-20 md:pt-12 md:pb-28">
                <Breadcrumb
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Testimoni' },
                    ]}
                />
                <h1 className="heading-tight mt-3 max-w-[820px] text-[40px] md:text-6xl">
                    Kata pelanggan dan bukti kiriman
                </h1>
                <p className="text-ink-soft mt-3.5 max-w-[680px] text-[17px] leading-relaxed md:text-lg">
                    Ulasan, foto packing dan foto barang di kargo dalam satu
                    dinding. Diunggah admin dari pesanan nyata.
                </p>

                {empty ? (
                    <div className="border-ink border-line mt-10 grid items-center gap-6 border-t border-b py-12 md:grid-cols-[minmax(0,1fr)_auto] md:py-14">
                        <div>
                            <h2 className="heading-tight text-[26px] md:text-[30px]">
                                Belum ada testimoni
                            </h2>
                            <p className="text-ink-soft mt-2.5 text-[17px] leading-relaxed">
                                Ulasan dan foto kiriman akan tampil di sini
                                setelah diunggah admin.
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
                        <div
                            role="tablist"
                            aria-label="Jenis"
                            className="hide-scrollbar border-line mt-8 flex gap-7 overflow-x-auto border-b"
                        >
                            {TABS.map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={tab === key}
                                    onClick={() => setTab(key)}
                                    className={cn(
                                        '-mb-px h-[52px] flex-none border-b-[3px] text-base whitespace-nowrap',
                                        tab === key
                                            ? 'border-brand text-ink font-bold'
                                            : 'text-muted border-transparent font-medium',
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div
                            role="tabpanel"
                            className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3"
                        >
                            {visible.map((tile) =>
                                tile.kind === 'ulasan' ? (
                                    <figure
                                        key={`u-${tile.item.id}`}
                                        className="border-line mb-6 flex break-inside-avoid flex-col gap-4 rounded-2xl border p-6 md:p-7"
                                    >
                                        <Quote
                                            className="text-brand size-7"
                                            aria-hidden="true"
                                        />
                                        <blockquote className="text-[17px] leading-relaxed">
                                            {tile.item.review}
                                        </blockquote>
                                        <figcaption className="flex items-center gap-3">
                                            {tile.item.photoUrl ? (
                                                <img
                                                    src={tile.item.photoUrl}
                                                    alt=""
                                                    className="size-11 rounded-full object-cover"
                                                />
                                            ) : (
                                                <span className="bg-brand-soft text-brand-ink flex size-11 items-center justify-center rounded-full text-sm font-extrabold">
                                                    {initials(
                                                        tile.item.shopName ||
                                                            tile.item
                                                                .customerName,
                                                    )}
                                                </span>
                                            )}
                                            <div>
                                                <div className="font-bold">
                                                    {tile.item.customerName}
                                                    {tile.item.shopName && (
                                                        <span className="text-ink-soft font-medium">
                                                            {' '}
                                                            ·{' '}
                                                            {tile.item.shopName}
                                                        </span>
                                                    )}
                                                </div>
                                                {tile.item.cityRole && (
                                                    <div className="text-muted text-sm">
                                                        {tile.item.cityRole}
                                                    </div>
                                                )}
                                            </div>
                                        </figcaption>
                                    </figure>
                                ) : (
                                    <figure
                                        key={`f-${tile.item.id}`}
                                        className="mb-6 break-inside-avoid"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setZoom(tile.item)}
                                            aria-label={`Perbesar foto${tile.item.caption ? `: ${tile.item.caption}` : ''}`}
                                            className="bg-tile block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                                        >
                                            {tile.item.imageUrl && (
                                                <img
                                                    src={tile.item.imageUrl}
                                                    alt={
                                                        tile.item.caption ??
                                                        'Foto kiriman'
                                                    }
                                                    loading="lazy"
                                                    className="w-full"
                                                />
                                            )}
                                        </button>
                                        {tile.item.caption && (
                                            <figcaption className="text-muted mt-2.5 text-sm">
                                                {tile.item.caption}
                                            </figcaption>
                                        )}
                                    </figure>
                                ),
                            )}
                        </div>
                        {visible.length === 0 && (
                            <p className="text-muted py-10 text-base">
                                Belum ada isi untuk jenis ini.
                            </p>
                        )}
                    </>
                )}

                <section className="bg-ink mt-14 flex flex-col items-start gap-6 rounded-[20px] p-7 text-white md:mt-20 md:flex-row md:items-center md:justify-between md:p-11">
                    <div className="max-w-[620px]">
                        <h2 className="heading-tight text-[28px] md:text-4xl">
                            Sudah pernah kulak di Angga Jaya?
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-slate-300">
                            Kirim foto paket yang Anda terima atau cerita
                            singkat lewat WhatsApp. Dengan izin Anda, admin bisa
                            menampilkannya di sini.
                        </p>
                    </div>
                    <a
                        href={whatsapp.link(
                            'Halo Admin Angga Jaya, saya mau kirim foto paket / testimoni.',
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                            btn.wa,
                            'h-[54px] flex-none px-6 max-md:w-full',
                        )}
                    >
                        <MessageCircle className="size-5" aria-hidden="true" />
                        Kirim lewat WhatsApp
                    </a>
                </section>
            </div>

            <ImageLightbox
                src={zoom?.imageUrl ?? null}
                alt={zoom?.caption ?? 'Foto kiriman'}
                isOpen={zoom !== null}
                onClose={() => setZoom(null)}
            />
        </PublicLayout>
    );
}
