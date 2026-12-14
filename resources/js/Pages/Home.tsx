import Marquee from '@/Components/store/Marquee';
import ProductCard from '@/Components/store/ProductCard';
import { useSite } from '@/hooks/useSite';
import PublicLayout from '@/Layouts/PublicLayout';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { LandingPageProps } from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Download,
    Headset,
    MapPin,
    MessageCircle,
    MousePointer2,
    Tag,
    Truck,
} from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

const BEST_SELLER_VISIBLE = 6;

const PERKS = [
    {
        icon: Award,
        title: 'Kualitas premium',
        text: 'Artikel dari merek yang laris di pasaran, dipilih untuk toko dan reseller.',
    },
    {
        icon: Tag,
        title: 'Harga grosir',
        text: 'Satu harga per kemasan untuk semua mitra. Tanpa harga coret, tanpa hitungan rumit.',
    },
    {
        icon: Truck,
        title: 'Kirim lewat kargo',
        text: 'Kirim lewat kargo pilihan Anda ke seluruh Indonesia. Admin bantu cek ongkir sebelum dikirim.',
    },
    {
        icon: Headset,
        title: 'Layanan CS',
        text: 'Admin membalas WhatsApp di jam kerja. Tanya stok, warna atau ongkir.',
    },
];

/* ---- Ilustrasi Cara Order: tiruan kecil UI situs ini ---- */
function Mock({
    children,
    className,
}: Readonly<{ children: ReactNode; className?: string }>) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                'border-line relative flex h-[168px] flex-col gap-2 overflow-hidden rounded-xl border bg-[#f9f8f6] p-3',
                className,
            )}
        >
            {children}
        </div>
    );
}

const mark = 'outline-2 outline-offset-[3px] outline-brand outline-dashed';
const Pointer = ({ className }: Readonly<{ className: string }>) => (
    <MousePointer2
        className={cn('fill-ink absolute size-7 stroke-white', className)}
    />
);

function CaraOrder({ images }: Readonly<{ images: string[] }>) {
    const [first, second] = images;
    const thumb = (src: string | undefined) =>
        src ? (
            <img
                src={src}
                alt=""
                className="h-[52px] w-full rounded-[5px] object-cover"
            />
        ) : (
            <div className="bg-tile h-[52px] rounded-[5px]" />
        );

    const steps: { title: string; text: string; mock: ReactNode }[] = [
        {
            title: 'Pilih produk',
            text: 'Cari di katalog atau lewat kategori, lalu buka halaman produknya.',
            mock: (
                <Mock>
                    <div className="grid grid-cols-2 gap-2">
                        {[first, second].map((src, index) => (
                            <div
                                key={index}
                                className={cn(
                                    'border-line rounded-lg border bg-white p-1',
                                    index === 1 && mark,
                                )}
                            >
                                {thumb(src)}
                                <div className="mt-1.5 mb-1 h-[5px] w-[70%] rounded bg-slate-300" />
                                <div className="bg-ink h-[5px] w-[45%] rounded" />
                            </div>
                        ))}
                    </div>
                    <Pointer className="right-6 bottom-7" />
                </Mock>
            ),
        },
        {
            title: 'Isi jumlah per ukuran',
            text: 'Atur jumlah di tiap ukuran yang dibutuhkan, lalu tekan Tambah ke keranjang.',
            mock: (
                <Mock className="gap-1.5 text-xs">
                    {[
                        ['M', '2'],
                        ['L', '0'],
                        ['XL', '1'],
                    ].map(([size, qty]) => (
                        <div
                            key={size}
                            className={cn(
                                'border-line flex items-center justify-between rounded-md border bg-white px-2 py-1',
                                qty !== '0' && 'bg-[#fff7f4]',
                            )}
                        >
                            <strong>{size}</strong>
                            <span className="border-line-strong inline-flex rounded border tabular-nums">
                                <span className="px-1.5">−</span>
                                <strong className="px-1.5">{qty}</strong>
                                <span className="px-1.5">+</span>
                            </span>
                        </div>
                    ))}
                    <div
                        className={cn(
                            'bg-ink mt-auto flex h-7 items-center justify-center rounded-md text-[11px] font-bold text-white',
                            mark,
                        )}
                    >
                        Tambah ke keranjang
                    </div>
                </Mock>
            ),
        },
        {
            title: 'Cek keranjang',
            text: 'Periksa ukuran dan jumlah. Ubah atau hapus item bila perlu.',
            mock: (
                <Mock>
                    {[first, second].map((src, index) => (
                        <div
                            key={index}
                            className="border-line flex items-center gap-2 rounded-lg border bg-white p-1.5"
                        >
                            {src ? (
                                <img
                                    src={src}
                                    alt=""
                                    className="size-[30px] rounded object-cover"
                                />
                            ) : (
                                <div className="bg-tile size-[30px] rounded" />
                            )}
                            <div className="flex-1">
                                <div className="h-[5px] w-[70%] rounded bg-slate-300" />
                                <div className="mt-1.5 h-[5px] w-[40%] rounded bg-slate-200" />
                            </div>
                        </div>
                    ))}
                    <div
                        className={cn(
                            'mt-auto flex justify-between rounded px-1 pt-1.5 text-xs font-bold',
                            mark,
                        )}
                    >
                        <span>Total</span>
                        <span className="h-3 w-16 rounded bg-slate-300" />
                    </div>
                </Mock>
            ),
        },
        {
            title: 'Isi data pengiriman',
            text: 'Isi nama penerima, alamat dan kargo pilihan, lalu buat invoice.',
            mock: (
                <Mock className="gap-1.5">
                    <div className="text-muted text-[11px] font-semibold">
                        Nama penerima
                    </div>
                    <div className="h-[18px] rounded border border-slate-300 bg-white" />
                    <div className="text-muted text-[11px] font-semibold">
                        Alamat &amp; ekspedisi
                    </div>
                    <div className="h-[18px] rounded border border-slate-300 bg-white" />
                    <div
                        className={cn(
                            'bg-ink mt-auto flex h-[30px] items-center justify-center rounded-md text-[11px] font-bold text-white',
                            mark,
                        )}
                    >
                        Buat invoice
                    </div>
                </Mock>
            ),
        },
        {
            title: 'Kirim invoice ke WhatsApp',
            text: 'Unduh invoice, buka WhatsApp admin, lalu lampirkan invoicenya.',
            mock: (
                <Mock className="gap-2">
                    <div className="border-line-strong flex h-[30px] items-center justify-center gap-1.5 rounded-md border bg-white text-[11px] font-bold">
                        <Download className="size-3.5" />
                        Unduh invoice
                    </div>
                    <div
                        className={cn(
                            'bg-wa mt-auto flex h-[34px] items-center justify-center gap-1.5 rounded-md text-xs font-bold text-white',
                            mark,
                        )}
                    >
                        <MessageCircle className="size-3.5" />
                        Buka WhatsApp admin
                    </div>
                    <Pointer className="right-7 bottom-0.5" />
                </Mock>
            ),
        },
    ];

    return (
        <ol className="hide-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {steps.map((step, index) => (
                <li
                    key={step.title}
                    className="flex w-[240px] flex-none snap-start flex-col gap-4 lg:w-auto"
                >
                    {step.mock}
                    <div>
                        <div className="font-headline text-brand text-[32px] leading-none font-extrabold">
                            {index + 1}
                        </div>
                        <h3 className="mt-2.5 mb-1.5 font-sans text-[17px] font-bold">
                            {step.title}
                        </h3>
                        <p className="text-muted text-[15px] leading-normal">
                            {step.text}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}

export default function Home({
    homeCategories,
    bestSellers,
    brandLogos,
}: Readonly<LandingPageProps>) {
    const { hero, contact } = useSite();
    const whatsapp = useWhatsapp();
    const [tab, setTab] = useState('semua');

    const stats = hero.stats
        .filter((stat) => stat.value.trim() !== '')
        .slice(0, 3);

    // Tab best seller: "Semua" + kategori yang punya produk terlaris,
    // urut mengikuti kategori utama di CMS.
    const tabs = useMemo(() => {
        const present = new Map<string, string>();
        for (const product of bestSellers) {
            if (product.category)
                present.set(product.category.slug, product.category.name);
        }
        const ordered: { key: string; label: string }[] = [];
        for (const category of homeCategories) {
            if (category.categorySlug && present.has(category.categorySlug)) {
                ordered.push({
                    key: category.categorySlug,
                    label: category.title,
                });
                present.delete(category.categorySlug);
            }
        }
        for (const [key, label] of present) ordered.push({ key, label });

        return [{ key: 'semua', label: 'Semua' }, ...ordered];
    }, [bestSellers, homeCategories]);

    const visible = bestSellers
        .filter((product) => tab === 'semua' || product.category?.slug === tab)
        .slice(0, BEST_SELLER_VISIBLE);
    const mockImages = bestSellers
        .map((product) => product.image)
        .filter((image): image is string => Boolean(image));

    return (
        <PublicLayout>
            <Head title="Grosir pakaian dalam per lusin" />

            {/* Hero: foto toko full-bleed + panel putih */}
            <section className="relative bg-slate-300 lg:h-[660px] lg:overflow-hidden">
                <img
                    src={hero.imageUrl ?? '/cabang_1.jpeg'}
                    alt="Toko Angga Jaya di Ruko Pasar Jati Baru, Jatiuwung"
                    className="h-[280px] w-full object-cover object-[50%_30%] sm:h-[380px] lg:absolute lg:inset-0 lg:h-full"
                />
                <div className="relative -mt-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
                    <div className="lg:page-wrap">
                        <div className="flex w-full flex-col gap-4 rounded-t-[20px] bg-white px-5 pt-7 pb-8 lg:w-[620px] lg:gap-5 lg:px-12 lg:pt-11 lg:pb-10">
                            {hero.eyebrow && (
                                <p className="text-brand-ink flex items-center gap-2 text-sm font-semibold md:text-[15px]">
                                    <MapPin
                                        className="size-[18px] flex-none"
                                        aria-hidden="true"
                                    />
                                    {hero.eyebrow}
                                </p>
                            )}
                            <h1 className="heading-tight text-[38px] leading-[1.04] md:text-[54px]">
                                {hero.title}
                            </h1>
                            {hero.subtitle && (
                                <p className="text-ink-soft text-base leading-relaxed md:text-lg">
                                    {hero.subtitle}
                                </p>
                            )}
                            <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                <a
                                    href={whatsapp.link(
                                        'Halo Admin Angga Jaya, saya mau tanya produk grosir.',
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(
                                        btn.wa,
                                        'h-[54px] px-6 text-base',
                                    )}
                                >
                                    <MessageCircle
                                        className="size-5"
                                        aria-hidden="true"
                                    />
                                    Chat admin di WhatsApp
                                </a>
                                <Link
                                    href="/products"
                                    className={cn(
                                        btn.outline,
                                        'border-ink h-[54px] px-6 text-base',
                                    )}
                                >
                                    Lihat katalog
                                    <ArrowRight
                                        className="size-[18px]"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Angka (3 sejajar, catatan pemilik) + logo merek berjalan */}
            {(stats.length > 0 || brandLogos.length > 0) && (
                <section className="border-line border-b">
                    <div className="page-wrap pt-8 pb-8 md:pt-12 md:pb-10">
                        {stats.length > 0 && (
                            <dl
                                className="grid"
                                style={{
                                    gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`,
                                }}
                            >
                                {stats.map((stat, index) => (
                                    <div
                                        key={stat.label}
                                        className={cn(
                                            'flex min-w-0 flex-col-reverse px-3 md:px-7',
                                            index === 0
                                                ? 'pl-0 md:pl-0'
                                                : 'border-line border-l',
                                        )}
                                    >
                                        <dt className="text-muted mt-1.5 text-xs leading-snug md:mt-2.5 md:text-[15px]">
                                            {stat.label}
                                        </dt>
                                        <dd className="font-headline text-[26px] leading-none font-extrabold tracking-[-0.03em] tabular-nums md:text-[44px]">
                                            {stat.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        {brandLogos.length > 0 && (
                            <div
                                className={cn(
                                    'flex flex-col gap-4 md:flex-row md:items-center md:gap-10',
                                    stats.length > 0 &&
                                        'border-line mt-8 border-t pt-6 md:mt-9 md:pt-7',
                                )}
                            >
                                <span className="text-muted flex-none text-sm md:text-[15px]">
                                    Merek yang tersedia
                                </span>
                                <Marquee
                                    label="Logo merek yang tersedia"
                                    duration={Math.max(
                                        18,
                                        brandLogos.length * 5,
                                    )}
                                    className="min-w-0 flex-1 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
                                    gapClassName="gap-10 pr-10 md:gap-14 md:pr-14"
                                >
                                    {/* Diulang agar pita tetap penuh walau logo sedikit. */}
                                    {[...brandLogos, ...brandLogos].map(
                                        (logo, index) =>
                                            logo.imageUrl ? (
                                                <img
                                                    key={`${logo.id}-${index}`}
                                                    src={logo.imageUrl}
                                                    alt={
                                                        index <
                                                        brandLogos.length
                                                            ? logo.name
                                                            : ''
                                                    }
                                                    loading="lazy"
                                                    className="h-10 w-auto max-w-[140px] object-contain mix-blend-multiply md:h-14 md:max-w-[180px]"
                                                />
                                            ) : null,
                                    )}
                                </Marquee>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Kategori utama */}
            {homeCategories.length > 0 && (
                <section className="page-wrap pt-16 md:pt-24">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8 md:gap-6">
                        <div className="max-w-[640px]">
                            <h2 className="heading-tight text-[32px] md:text-[44px]">
                                Kategori utama
                            </h2>
                            <p className="text-ink-soft mt-3 text-base leading-relaxed md:text-[17px]">
                                Mulai dari yang paling sering dicari toko. Tiap
                                kategori membuka katalog yang sudah tersaring.
                            </p>
                        </div>
                        <Link
                            href="/products"
                            className="text-brand hover:text-brand-hover inline-flex items-center gap-2 font-bold"
                        >
                            Semua kategori
                            <ArrowRight
                                className="size-[18px]"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                        {homeCategories.map((category) => (
                            <Link
                                key={category.id}
                                href={
                                    category.categorySlug
                                        ? `/products?category=${encodeURIComponent(category.categorySlug)}`
                                        : '/products'
                                }
                                className="group bg-tile relative block aspect-square overflow-hidden rounded-2xl md:aspect-[4/3] md:rounded-[18px]"
                            >
                                {category.imageUrl && (
                                    <img
                                        src={category.imageUrl}
                                        alt=""
                                        loading="lazy"
                                        className="size-full object-cover transition-transform duration-[350ms] group-hover:scale-[1.03]"
                                    />
                                )}
                                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2.5 md:inset-x-3.5 md:bottom-3.5 md:px-4 md:py-3.5">
                                    <div className="min-w-0">
                                        <div className="font-headline truncate text-[15px] font-extrabold tracking-[-0.01em] md:text-xl">
                                            {category.title}
                                        </div>
                                        <div className="text-muted mt-0.5 text-xs tabular-nums md:text-sm">
                                            {category.productCount} artikel
                                        </div>
                                    </div>
                                    <span className="bg-brand hidden size-10 flex-none items-center justify-center rounded-full text-white md:flex">
                                        <ArrowRight
                                            className="size-[18px]"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Best seller: tab geser ke samping (catatan pemilik) */}
            {bestSellers.length > 0 && (
                <section className="page-wrap pt-16 md:pt-28">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="heading-tight text-[32px] md:text-[44px]">
                                Best seller
                            </h2>
                            <p className="text-ink-soft mt-3 text-base leading-relaxed">
                                Artikel yang paling sering diambil ulang oleh
                                toko dan reseller.
                            </p>
                        </div>
                    </div>
                    <div
                        role="tablist"
                        aria-label="Kategori best seller"
                        className="hide-scrollbar border-line -mx-5 mt-6 flex snap-x gap-2 overflow-x-auto border-b px-5 pb-3 md:mx-0 md:px-0"
                    >
                        {tabs.map((item) => {
                            const selected = item.key === tab;

                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setTab(item.key)}
                                    className={cn(
                                        'h-11 flex-none snap-start rounded-full px-4 text-[15px] whitespace-nowrap transition-colors',
                                        selected
                                            ? 'bg-brand font-bold text-white'
                                            : 'border-line-strong text-ink-soft hover:border-ink border bg-white font-medium',
                                    )}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                    <div
                        role="tabpanel"
                        className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10"
                    >
                        {visible.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                    <div className="mt-9 flex justify-center">
                        <Link
                            href="/products"
                            className={cn(
                                btn.brand,
                                'h-[52px] w-full px-7 text-base sm:w-auto',
                            )}
                        >
                            Lihat katalog lengkap
                            <ArrowRight
                                className="size-[18px]"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                </section>
            )}

            {/* Keunggulan */}
            <section className="bg-paper mt-20 md:mt-32">
                <div className="page-wrap grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-0">
                    <figure className="lg:-my-10">
                        <img
                            src="/cabang_2.jpeg"
                            alt="Toko Angga Jaya 2 di Curug, Kabupaten Tangerang"
                            loading="lazy"
                            className="aspect-[5/4] w-full rounded-[20px] object-cover"
                        />
                        {contact.branches[1] && (
                            <figcaption className="text-muted mt-3 text-sm">
                                {contact.branches[1].name},{' '}
                                {contact.branches[1].address}
                            </figcaption>
                        )}
                    </figure>
                    <div className="lg:py-24">
                        <h2 className="heading-tight text-[32px] md:text-[44px]">
                            Kenapa toko kulakan di Angga Jaya
                        </h2>
                        <div className="mt-7 flex flex-col md:mt-8">
                            {PERKS.map(({ icon: Icon, title, text }) => (
                                <div
                                    key={title}
                                    className="grid grid-cols-[48px_minmax(0,1fr)] gap-[18px] border-t border-[#ddd9d2] py-5"
                                >
                                    <span className="text-brand flex size-12 items-center justify-center rounded-full bg-white">
                                        <Icon
                                            className="size-[22px]"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h3 className="heading-tight text-xl">
                                            {title}
                                        </h3>
                                        <p className="text-ink-soft mt-1.5 text-base leading-relaxed">
                                            {text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Cara order */}
            <section className="page-wrap pt-20 pb-20 md:pt-32 md:pb-28">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10 md:gap-6">
                    <h2 className="heading-tight max-w-[620px] text-[32px] md:text-[44px]">
                        Cara order, dari katalog sampai WhatsApp admin
                    </h2>
                    <p className="text-ink-soft max-w-[420px] text-base leading-relaxed">
                        Bagian yang perlu ditekan diberi tanda garis
                        putus-putus.
                    </p>
                </div>
                <CaraOrder images={mockImages} />
            </section>

            {/* CTA merah */}
            <section className="bg-brand text-white">
                <div className="page-wrap flex flex-wrap items-center justify-between gap-8 py-14 md:gap-10 md:py-[72px]">
                    <div className="max-w-[680px]">
                        <h2 className="heading-tight text-[30px] md:text-[44px]">
                            Tanya stok, warna atau ongkir langsung ke admin.
                        </h2>
                        <p className="mt-3.5 text-base text-[#ffe4da] md:text-lg">
                            WhatsApp{' '}
                            <span className="tabular-nums">
                                {whatsapp.display}
                            </span>
                            {whatsapp.hours && <> · {whatsapp.hours}</>}
                        </p>
                    </div>
                    <a
                        href={whatsapp.link()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink inline-flex h-[60px] items-center gap-3 rounded-[14px] bg-white px-7 text-[17px] font-extrabold max-sm:w-full max-sm:justify-center"
                    >
                        <MessageCircle
                            className="text-wa size-[22px]"
                            aria-hidden="true"
                        />
                        Chat WhatsApp
                    </a>
                </div>
            </section>
        </PublicLayout>
    );
}
