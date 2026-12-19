import Icon from '@/Components/Storefront/Icon';
import { usePanels } from '@/Components/Storefront/panels';
import { CategoryPhoto, SpritePhoto } from '@/Components/Storefront/Photo';
import ProductCard from '@/Components/Storefront/ProductCard';
import { ContactBand } from '@/Components/Storefront/Sections';
import SortDropdown from '@/Components/Storefront/SortDropdown';
import { useSite } from '@/hooks/useSite';
import { storeLayout } from '@/Layouts/StoreLayout';
import { catalogUrl, CHAT_MESSAGE } from '@/lib/shop';
import { useWhatsapp } from '@/lib/whatsapp';
import type {
    BrandLogoItem,
    CatalogSort,
    HomeCategoryItem,
    LandingPageProps,
    ProductSummary,
} from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import heroPhoto from '../../../store/images/hero.webp';
import tokoPhoto from '../../../store/images/toko.webp';

/** React 18 belum mengenal `fetchPriority`; atribut HTML ditulis langsung. */
const HIGH_PRIORITY = { fetchpriority: 'high' } as Record<string, string>;

/** Titik di foto hero menuju kategori (posisi diatur CSS `.spot:nth-of-type`). */
const HERO_SPOTS = [
    {
        slug: 'oblong-atasan-tanktop',
        label: 'Singlet katun',
        aria: 'Lihat singlet',
    },
    { slug: 'celana-dalam-cowok', label: 'Boxer pria', aria: 'Lihat boxer' },
    { slug: 'bra', label: 'Bra tanpa kawat', aria: 'Lihat bra' },
];

function Hero({ categories }: Readonly<{ categories: HomeCategoryItem[] }>) {
    const { hero } = useSite();
    const wa = useWhatsapp();
    const slugs = new Set(categories.map((category) => category.categorySlug));

    return (
        <section className="hero" aria-labelledby="intro">
            <div className="wrap">
                <div className="copy">
                    {hero.eyebrow && (
                        <p className="kicker">
                            <Icon name="Store" /> {hero.eyebrow}
                        </p>
                    )}
                    <h1 id="intro">
                        {hero.title}
                        {hero.accent && (
                            <>
                                <br />
                                untuk{' '}
                                <em>
                                    {hero.accent}
                                    <svg
                                        viewBox="0 0 260 14"
                                        preserveAspectRatio="none"
                                        aria-hidden="true"
                                    >
                                        <path d="M2 11Q103 -6 253 5Q263 7 254 9Q122 4 4 14Z" />
                                    </svg>
                                </em>
                            </>
                        )}
                    </h1>
                    {hero.subtitle && <p className="lede">{hero.subtitle}</p>}
                    <div className="cta">
                        <Link className="btn primary" href="/products">
                            Lihat katalog <Icon name="ArrowRight" />
                        </Link>
                        <a
                            className="btn outline"
                            href={wa.link(CHAT_MESSAGE)}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Icon name="Wa" /> Chat WhatsApp
                        </a>
                    </div>
                </div>
                <div className="scene">
                    {hero.imageUrl ? (
                        <img
                            className="customPic"
                            src={hero.imageUrl}
                            {...HIGH_PRIORITY}
                            alt={hero.title}
                        />
                    ) : (
                        <>
                            <img
                                src={heroPhoto}
                                {...HIGH_PRIORITY}
                                width="1536"
                                height="1024"
                                alt="Singlet katun, boxer pria dan bra dalam berbagai pilihan warna"
                            />
                            {HERO_SPOTS.filter((spot) =>
                                slugs.has(spot.slug),
                            ).map((spot) => (
                                <Link
                                    key={spot.slug}
                                    className="spot"
                                    href={catalogUrl({ category: spot.slug })}
                                    aria-label={spot.aria}
                                >
                                    <Icon name="Plus" />
                                    <span>{spot.label}</span>
                                </Link>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

function Metrics() {
    const stats = useSite().hero.stats.filter((stat) => stat.value?.trim());

    if (!stats.length) return null;

    return (
        <section className="wrap metrics" aria-label="Statistik usaha">
            {stats.map((stat) => (
                <div key={stat.label}>
                    <b>{stat.value}</b>
                    {stat.label}
                </div>
            ))}
        </section>
    );
}

function Categories({
    categories,
}: Readonly<{ categories: HomeCategoryItem[] }>) {
    if (!categories.length) return null;

    return (
        <section className="wrap categories" id="kategori">
            <div className="title">
                <h2>Belanja per kategori</h2>
                <Link className="more" href="/products">
                    Semua produk <Icon name="ArrowUpRight" />
                </Link>
            </div>
            <div id="tiles">
                {categories.map((category) => (
                    <Link
                        key={category.id}
                        href={catalogUrl({ category: category.categorySlug })}
                    >
                        <CategoryPhoto
                            slug={category.categorySlug}
                            customUrl={
                                category.hasCustomImage
                                    ? category.imageUrl
                                    : null
                            }
                            fallbackUrl={category.imageUrl}
                        />
                        {category.title}
                    </Link>
                ))}
            </div>
        </section>
    );
}

function Brands({ logos }: Readonly<{ logos: BrandLogoItem[] }>) {
    const items = logos.filter((logo) => logo.imageUrl);
    if (!items.length) return null;

    const set = (copy: boolean) => (
        <div className="set" aria-hidden={copy || undefined}>
            {items.map((logo) => (
                <Link
                    key={logo.id}
                    href={catalogUrl({ search: logo.name })}
                    data-brand={logo.name}
                    tabIndex={copy ? -1 : undefined}
                >
                    <img
                        className="customPic"
                        src={logo.imageUrl ?? ''}
                        alt={logo.name}
                    />
                </Link>
            ))}
        </div>
    );

    return (
        <section className="wrap brands" aria-label="Merek pilihan">
            <h2>Merek pilihan</h2>
            <div className="rail">
                <div className="track">
                    {set(false)}
                    {set(true)}
                </div>
            </div>
        </section>
    );
}

function BestSellers({
    categories,
    featured,
    categoryProducts,
}: Readonly<{
    categories: HomeCategoryItem[];
    featured: ProductSummary[];
    categoryProducts: Record<string, ProductSummary[]>;
}>) {
    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState<CatalogSort>('best');
    const tabs = categories.filter((category) => category.categorySlug);

    const products = useMemo(() => {
        const list = [
            ...(filter === 'all' ? featured : (categoryProducts[filter] ?? [])),
        ];

        if (sort === 'low' || sort === 'high') {
            list.sort(
                (a, b) => (a.minPrice - b.minPrice) * (sort === 'low' ? 1 : -1),
            );
        } else if (sort === 'newest') {
            list.sort(
                (a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id,
            );
        }

        return list;
    }, [filter, sort, featured, categoryProducts]);

    const title =
        filter !== 'all'
            ? (tabs.find((tab) => tab.categorySlug === filter)?.title ??
              'Katalog produk')
            : sort === 'newest'
              ? 'Produk terbaru'
              : sort !== 'best'
                ? 'Katalog produk'
                : 'Produk terlaris';

    return (
        <section className="wrap catalog" id="katalog">
            <div className="title">
                <h2 id="listing">{title}</h2>
                <SortDropdown value={sort} onChange={setSort} />
            </div>
            <div className="filters">
                <button
                    type="button"
                    aria-pressed={filter === 'all'}
                    onClick={() => setFilter('all')}
                >
                    Semua
                </button>
                {tabs.map((tab) => (
                    <button
                        type="button"
                        key={tab.id}
                        aria-pressed={filter === tab.categorySlug}
                        onClick={() => setFilter(tab.categorySlug ?? 'all')}
                    >
                        {tab.title}
                    </button>
                ))}
            </div>
            <div id="products" aria-live="polite">
                {products.length ? (
                    products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))
                ) : (
                    <div className="no-match">
                        <h3>Belum ada produk</h3>
                        <p>Pilih kategori lain atau buka katalog lengkap.</p>
                    </div>
                )}
            </div>
            <Link
                className="btn outline"
                id="expand"
                href={catalogUrl({
                    category: filter === 'all' ? null : filter,
                    sort,
                })}
            >
                Lihat katalog lengkap <Icon name="ArrowRight" />
            </Link>
        </section>
    );
}

function Story() {
    return (
        <section id="toko">
            <div className="wrap story">
                <img
                    src={tokoPhoto}
                    alt="Tampak depan toko Angga Jaya di Jatiuwung, Tangerang"
                    loading="lazy"
                />
                <div>
                    <p className="kicker">Tentang Angga Jaya</p>
                    <h2>
                        Dari Tangerang ke <em>toko Anda</em>
                    </h2>
                    <p>
                        Kunjungi toko kami di Jatiuwung dan Curug, atau pesan
                        lewat WhatsApp. Admin siap membantu cek pilihan warna,
                        stok, dan ongkir sebelum barang dikirim.
                    </p>
                    <ul>
                        <li>
                            <Icon name="PackageCheck" />
                            <span>Kualitas Premium</span>
                        </li>
                        <li>
                            <Icon name="Tags" />
                            <span>Harga Grosir</span>
                        </li>
                        <li>
                            <Icon name="Truck" />
                            <span>Kargo Termurah</span>
                        </li>
                        <li>
                            <Icon name="Wa" />
                            <span>Layanan CS</span>
                        </li>
                    </ul>
                    <Link className="more" href="/tentang-kami">
                        Tentang toko kami <Icon name="ArrowDown" />
                    </Link>
                </div>
            </div>
        </section>
    );
}

/** Lima contoh langkah "Cara pesan" (ilustrasi tampilan, tidak mengubah keranjang). */
const GUIDE: {
    label: string;
    title: string;
    text: ReactNode;
    demo: ReactNode;
}[] = [
    {
        label: 'Perbesar contoh memilih produk',
        title: 'Pilih produk',
        text: 'Cari produk di katalog, lalu tekan fotonya untuk melihat harga dan pilihan ukuran.',
        demo: (
            <span className="demo catalog-demo" aria-hidden="true">
                <span>
                    <SpritePhoto index={0} sheet="produk" />
                    CD Sorex<b>Rp78.000</b>
                </span>
                <span className="target">
                    <SpritePhoto index={1} sheet="produk" />
                    Boxer Rider<b>Rp168.000</b>
                </span>
            </span>
        ),
    },
    {
        label: 'Perbesar contoh jumlah per ukuran',
        title: 'Atur jumlah per ukuran',
        text: (
            <>
                Isi jumlah lusin untuk tiap ukuran, lalu tekan{' '}
                <strong>Tambah ke keranjang</strong>.
            </>
        ),
        demo: (
            <span className="demo size-demo" aria-hidden="true">
                <span>
                    M
                    <b>
                        − <strong>1</strong> +
                    </b>
                </span>
                <span>
                    L
                    <b>
                        − <strong>2</strong> +
                    </b>
                </span>
                <span>
                    XL
                    <b>
                        − <strong>0</strong> +
                    </b>
                </span>
                <span className="sample-action target">
                    <Icon name="ShoppingBag" />
                    Tambah ke keranjang
                </span>
            </span>
        ),
    },
    {
        label: 'Perbesar contoh keranjang',
        title: 'Cek keranjang',
        text: 'Periksa ukuran, jumlah, dan total harga. Jika sudah sesuai, lanjut ke data pengiriman.',
        demo: (
            <span className="demo bag-demo" aria-hidden="true">
                <span>
                    <SpritePhoto index={1} sheet="produk" />
                    <span>
                        Boxer Rider<small>M · 1 lusin</small>
                    </span>
                    <b>Rp168.000</b>
                </span>
                <span>
                    <SpritePhoto index={1} sheet="produk" />
                    <span>
                        Boxer Rider<small>L · 2 lusin</small>
                    </span>
                    <b>Rp336.000</b>
                </span>
                <span className="subtotal">
                    Total <b>Rp504.000</b>
                </span>
                <span className="sample-action target">
                    Isi data pengiriman
                    <Icon name="ArrowRight" />
                </span>
            </span>
        ),
    },
    {
        label: 'Perbesar contoh data pengiriman',
        title: 'Isi data pengiriman',
        text: (
            <>
                Masukkan nama penerima, alamat lengkap, dan ekspedisi. Tekan{' '}
                <strong>Buat invoice</strong>.
            </>
        ),
        demo: (
            <span className="demo form-demo" aria-hidden="true">
                <span>
                    Nama penerima<b>Rina</b>
                </span>
                <span>
                    Alamat &amp; ekspedisi<b>Bandung · Kargo</b>
                </span>
                <span className="sample-action target">
                    Buat invoice
                    <Icon name="ArrowRight" />
                </span>
            </span>
        ),
    },
    {
        label: 'Perbesar contoh pengiriman invoice',
        title: 'Kirim ke WhatsApp',
        text: 'Unduh invoice, buka chat admin, lalu lampirkan gambar invoice sebelum mengirim pesan.',
        demo: (
            <span className="demo invoice-demo" aria-hidden="true">
                <span className="bill">
                    <Icon name="ClipboardList" />
                    <span>
                        Invoice pesanan<small>3 lusin · Rp504.000</small>
                    </span>
                    <Icon name="Check" />
                </span>
                <span className="sample-action download">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                    >
                        <path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5" />
                    </svg>
                    Unduh invoice
                </span>
                <span className="sample-action target">
                    <Icon name="Wa" />
                    Buka WhatsApp admin
                </span>
            </span>
        ),
    },
];

function Walkthrough({
    index,
    go,
}: Readonly<{ index: number; go: (index: number) => void }>) {
    const step = GUIDE[index];
    const last = index === GUIDE.length - 1;

    return (
        <div className="walkthrough">
            {step.demo}
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            <div className="walk-controls">
                {index > 0 && (
                    <button
                        type="button"
                        className="btn outline"
                        aria-label="Langkah sebelumnya"
                        onClick={() => go(index - 1)}
                    >
                        <Icon name="ArrowLeft" />
                    </button>
                )}
                {last ? (
                    <Link className="btn primary" href="/products">
                        Lihat katalog
                        <Icon name="ArrowRight" />
                    </Link>
                ) : (
                    <button
                        type="button"
                        className="btn primary"
                        onClick={() => go(index + 1)}
                    >
                        Langkah berikutnya
                        <Icon name="ArrowRight" />
                    </button>
                )}
            </div>
        </div>
    );
}

function Steps() {
    const panels = usePanels();
    const list = useRef<HTMLOListElement>(null);
    const [status, setStatus] = useState({
        text: '',
        atStart: true,
        atEnd: false,
    });

    const openStep = useCallback(
        function show(index: number) {
            panels.open({
                title: `Langkah ${index + 1} dari ${GUIDE.length}`,
                body: <Walkthrough key={index} index={index} go={show} />,
            });
        },
        [panels],
    );

    const stepWidth = () => {
        const items = list.current?.children;
        if (!items || items.length < 2) return 1;

        return (
            (items[1] as HTMLElement).offsetLeft -
                (items[0] as HTMLElement).offsetLeft || 1
        );
    };

    useEffect(() => {
        const guide = list.current;
        if (!guide) return;

        const sync = () => {
            const width = stepWidth();
            const first = Math.round(guide.scrollLeft / width) + 1;
            const visible = Math.max(1, Math.round(guide.clientWidth / width));
            const range =
                visible === 1
                    ? `${first}`
                    : `${first}–${Math.min(GUIDE.length, first + visible - 1)}`;

            setStatus({
                text: `Langkah ${range} dari ${GUIDE.length}`,
                atStart: guide.scrollLeft < 2,
                atEnd:
                    guide.scrollLeft + guide.clientWidth >=
                    guide.scrollWidth - 2,
            });
        };

        sync();
        guide.addEventListener('scroll', sync, { passive: true });
        const observer = new ResizeObserver(sync);
        observer.observe(guide);

        return () => {
            guide.removeEventListener('scroll', sync);
            observer.disconnect();
        };
    }, []);

    return (
        <section className="wrap steps" id="pesan">
            <div className="guide-heading">
                <h2 id="guide-title">
                    Cara pesan, dari katalog
                    <br />
                    sampai <em>WhatsApp</em>
                </h2>
                <p>
                    <span aria-hidden="true"></span>Garis putus-putus menandai
                    bagian yang perlu ditekan.
                </p>
            </div>
            <ol className="guide-list" aria-labelledby="guide-title" ref={list}>
                {GUIDE.map((step, index) => (
                    <li key={step.title}>
                        <button
                            type="button"
                            className="example"
                            aria-label={step.label}
                            onClick={() => openStep(index)}
                        >
                            {step.demo}
                        </button>
                        <h3>{step.title}</h3>
                        <p>{step.text}</p>
                    </li>
                ))}
            </ol>
            <div className="guide-nav">
                <button
                    type="button"
                    className="icon"
                    aria-label="Langkah sebelumnya"
                    disabled={status.atStart}
                    onClick={() =>
                        list.current?.scrollBy({ left: -stepWidth() })
                    }
                >
                    <Icon name="ArrowLeft" />
                </button>
                <span aria-live="polite">{status.text}</span>
                <button
                    type="button"
                    className="icon"
                    aria-label="Langkah berikutnya"
                    disabled={status.atEnd}
                    onClick={() =>
                        list.current?.scrollBy({ left: stepWidth() })
                    }
                >
                    <Icon name="ArrowRight" />
                </button>
            </div>
            <ContactBand />
        </section>
    );
}

export default function Home({
    homeCategories,
    featured,
    categoryProducts,
    brandLogos,
}: Readonly<LandingPageProps>) {
    return (
        <>
            <Head title="Beranda" />
            <Hero categories={homeCategories} />
            <Metrics />
            <Categories categories={homeCategories} />
            <Brands logos={brandLogos} />
            <div id="homeMount" hidden></div>
            <BestSellers
                categories={homeCategories}
                featured={featured}
                categoryProducts={categoryProducts}
            />
            <Story />
            <Steps />
        </>
    );
}

Home.layout = storeLayout;
