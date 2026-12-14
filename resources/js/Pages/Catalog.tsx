import BannerCarousel from '@/Components/store/BannerCarousel';
import Breadcrumb from '@/Components/store/Breadcrumb';
import Pagination from '@/Components/store/Pagination';
import ProductCard from '@/Components/store/ProductCard';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatRupiah } from '@/lib/format';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { CatalogPageProps, ProductSummary } from '@/types/domain';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronRight,
    LayoutGrid,
    List,
    MessageCircle,
    Search,
    X,
} from 'lucide-react';
import { Fragment, useEffect, useState, type FormEvent } from 'react';

type Filters = CatalogPageProps['filters'];
type View = 'card' | 'list';

const VIEW_KEY = 'catalog_view';
const STRIP_AFTER = 6;

const selectClass =
    'border-line-strong text-ink h-11 min-w-0 rounded-[10px] border bg-white py-0 pr-9 pl-3.5 text-[15px] font-medium focus:border-ink focus:ring-0';

function filterParams(filters: Filters, page?: number) {
    return {
        ...(filters.search ? { search: filters.search } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.brand ? { brand: filters.brand } : {}),
        ...(filters.sort && filters.sort !== 'newest'
            ? { sort: filters.sort }
            : {}),
        ...(page && page > 1 ? { page: String(page) } : {}),
    };
}

function PriceList({ products }: Readonly<{ products: ProductSummary[] }>) {
    return (
        <div className="mt-6 overflow-x-auto md:mt-7">
            <table className="w-full border-collapse text-[15px] tabular-nums md:text-base">
                <thead>
                    <tr className="text-muted border-ink border-b text-left text-[13px] font-semibold">
                        <th className="w-[68px] pr-3 pb-3">
                            <span className="sr-only">Foto</span>
                        </th>
                        <th className="px-3 pb-3">Artikel</th>
                        <th className="hidden px-3 pb-3 md:table-cell">
                            Kategori
                        </th>
                        <th className="hidden px-3 pb-3 sm:table-cell">
                            Kemasan
                        </th>
                        <th className="px-3 pb-3 text-right">Harga</th>
                        <th className="hidden w-[130px] pb-3 pl-3 lg:table-cell">
                            <span className="sr-only">Aksi</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {products.map((product) => (
                        <tr
                            key={product.id}
                            className="border-line border-b align-middle hover:bg-stone-50"
                        >
                            <td className="py-3.5 pr-3">
                                <img
                                    src={product.image ?? ''}
                                    alt=""
                                    loading="lazy"
                                    className="bg-tile block size-14 rounded-lg object-cover"
                                />
                            </td>
                            <td className="px-3 py-3.5">
                                <Link
                                    href={`/product/${product.slug}`}
                                    className="hover:text-brand-hover font-bold"
                                >
                                    {product.name}
                                </Link>
                                {product.highlightBadge && (
                                    <span className="text-brand-ink ml-1.5 text-xs font-extrabold">
                                        {product.highlightBadge}
                                    </span>
                                )}
                                <span className="text-muted mt-0.5 block text-sm sm:hidden">
                                    {product.unitLabel}
                                </span>
                            </td>
                            <td className="text-ink-soft hidden px-3 py-3.5 md:table-cell">
                                {product.category?.name}
                            </td>
                            <td className="text-ink-soft hidden px-3 py-3.5 sm:table-cell">
                                {product.unitLabel}
                            </td>
                            <td className="px-3 py-3.5 text-right font-extrabold whitespace-nowrap">
                                {formatRupiah(product.minPrice)}
                            </td>
                            <td className="hidden py-3.5 pl-3 text-right lg:table-cell">
                                <Link
                                    href={`/product/${product.slug}`}
                                    className="border-line-strong hover:border-ink inline-flex h-10 items-center rounded-[10px] border px-3.5 text-sm font-semibold"
                                >
                                    Pilih ukuran
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-muted mt-3.5 text-sm">
                Harga termurah per kemasan. Harga tiap ukuran tampil di halaman
                produk.
            </p>
        </div>
    );
}

export default function Catalog({
    banners,
    products,
    categories,
    brands,
    totalProducts,
    filters,
}: Readonly<CatalogPageProps>) {
    const whatsapp = useWhatsapp();
    const [search, setSearch] = useState(filters.search);
    const [view, setView] = useState<View>('card');

    useEffect(() => setSearch(filters.search), [filters.search]);

    useEffect(() => {
        if (localStorage.getItem(VIEW_KEY) === 'list') {
            setView('list');
        }
    }, []);

    const changeView = (next: View) => {
        setView(next);
        localStorage.setItem(VIEW_KEY, next);
    };

    const visit = (next: Partial<Filters>) => {
        router.get('/products', filterParams({ ...filters, ...next }), {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        visit({ search: search.trim() });
    };

    const hrefFor = (page: number) => {
        const query = new URLSearchParams(filterParams(filters, page));
        const qs = query.toString();

        return `/products${qs ? `?${qs}` : ''}#hasil`;
    };

    const activeCategory = categories.find(
        (category) => category.slug === filters.category,
    );
    const heading = filters.search
        ? `Hasil "${filters.search}"`
        : (activeCategory?.name ?? 'Semua artikel');
    const items = products.data;
    const isFiltered = Boolean(
        filters.search || filters.category || filters.brand,
    );
    const askText = filters.search
        ? `Halo Admin Angga Jaya, saya cari artikel "${filters.search}". Apakah ada stoknya?`
        : 'Halo Admin Angga Jaya, saya mau tanya stok artikel yang belum ada di katalog.';

    const categoryOptions = [
        { slug: '', name: 'Semua artikel' },
        ...categories.map(({ slug, name }) => ({ slug, name })),
    ];

    return (
        <PublicLayout>
            <Head title="Katalog grosir" />
            <div className="page-wrap pt-8 pb-20 md:pt-12 md:pb-28">
                {/* Judul + cari */}
                <div className="border-ink grid items-end gap-6 border-b pb-6 md:pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-12">
                    <div>
                        <Breadcrumb
                            items={[
                                { label: 'Home', href: '/' },
                                { label: 'Katalog' },
                            ]}
                        />
                        <h1 className="heading-tight mt-3 text-[40px] md:text-[64px]">
                            Katalog grosir
                        </h1>
                        <p className="text-ink-soft mt-3 flex flex-wrap text-[15px] tabular-nums md:mt-3.5 md:text-base">
                            <span className="border-line-strong border-r pr-4">
                                <strong className="text-ink">
                                    {totalProducts}
                                </strong>{' '}
                                artikel
                            </span>
                            <span className="border-line-strong border-r px-4">
                                <strong className="text-ink">
                                    {brands.length}
                                </strong>{' '}
                                merek
                            </span>
                            <span className="pl-4">
                                <strong className="text-ink">
                                    {categories.length}
                                </strong>{' '}
                                kategori
                            </span>
                        </p>
                    </div>
                    <form
                        role="search"
                        onSubmit={submitSearch}
                        className="border-ink flex items-center gap-3 border-b-2"
                    >
                        <Search
                            className="text-muted size-6 flex-none"
                            aria-hidden="true"
                        />
                        <label htmlFor="catalog-search" className="sr-only">
                            Cari artikel
                        </label>
                        <input
                            id="catalog-search"
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Cari nama artikel atau merek"
                            className="text-ink h-14 min-w-0 flex-1 border-0 bg-transparent px-0 text-[17px] font-medium outline-none focus:ring-0 md:h-16 md:text-xl"
                        />
                        {filters.search && (
                            <button
                                type="button"
                                onClick={() => visit({ search: '' })}
                                aria-label="Hapus pencarian"
                                className="text-muted flex size-11 flex-none items-center justify-center"
                            >
                                <X className="size-5" aria-hidden="true" />
                            </button>
                        )}
                        <button
                            type="submit"
                            className={cn(btn.ink, 'h-[46px] flex-none px-5')}
                        >
                            Cari
                        </button>
                    </form>
                </div>

                {/* Tab kategori (mobile & tablet) */}
                <nav
                    aria-label="Kategori"
                    className="hide-scrollbar border-line -mx-5 mt-2 flex overflow-x-auto border-b px-5 lg:hidden"
                >
                    {categoryOptions.map((category) => {
                        const selected = category.slug === filters.category;

                        return (
                            <button
                                key={category.slug || 'semua'}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                    visit({ category: category.slug })
                                }
                                className={cn(
                                    'h-12 flex-none border-b-2 px-3 text-[15px] whitespace-nowrap',
                                    selected
                                        ? 'border-brand text-ink font-bold'
                                        : 'text-ink-soft border-transparent font-medium',
                                )}
                            >
                                {category.name}
                            </button>
                        );
                    })}
                </nav>

                <div className="mt-6 grid items-start gap-14 md:mt-10 lg:grid-cols-[248px_minmax(0,1fr)]">
                    {/* Rel kategori (desktop) */}
                    <aside className="sticky top-[100px] hidden flex-col gap-7 lg:flex">
                        <nav aria-label="Kategori">
                            <span className="text-muted mb-2 block text-[13px] font-bold">
                                Kategori
                            </span>
                            {categoryOptions.map((category) => {
                                const selected =
                                    category.slug === filters.category;

                                return (
                                    <button
                                        key={category.slug || 'semua'}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() =>
                                            visit({ category: category.slug })
                                        }
                                        className={cn(
                                            'flex min-h-11 w-full items-center justify-between pl-4 text-left text-base',
                                            selected
                                                ? 'text-ink bg-stone-50 font-bold shadow-[inset_3px_0_0_var(--color-brand)]'
                                                : 'text-ink-soft hover:text-ink font-medium',
                                        )}
                                    >
                                        {category.name}
                                        <ChevronRight
                                            className={cn(
                                                'size-4',
                                                selected
                                                    ? 'text-brand'
                                                    : 'text-transparent',
                                            )}
                                            aria-hidden="true"
                                        />
                                    </button>
                                );
                            })}
                        </nav>
                        <div className="bg-paper flex flex-col gap-2.5 rounded-2xl p-5">
                            <strong className="text-base">Tidak ketemu?</strong>
                            <p className="text-ink-soft text-sm leading-relaxed">
                                Stok di toko lebih banyak dari yang tampil di
                                katalog. Kirim nama atau fotonya.
                            </p>
                            <a
                                href={whatsapp.link(askText)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(btn.wa, 'h-[46px] text-[15px]')}
                            >
                                <MessageCircle
                                    className="size-[18px]"
                                    aria-hidden="true"
                                />
                                Tanya admin
                            </a>
                        </div>
                    </aside>

                    <div className="min-w-0">
                        {!isFiltered && <BannerCarousel banners={banners} />}

                        {/* Toolbar */}
                        <div
                            id="hasil"
                            className={cn(
                                'flex scroll-mt-28 flex-wrap items-end justify-between gap-5',
                                !isFiltered && banners.length > 0 && 'mt-9',
                            )}
                        >
                            <div>
                                <h2 className="heading-tight text-[26px] md:text-[32px]">
                                    {heading}
                                </h2>
                                <p className="text-muted mt-1.5 text-[15px] tabular-nums">
                                    {products.total > 0 && products.from
                                        ? `${products.from}–${products.to} dari ${products.total} artikel`
                                        : '0 artikel'}
                                </p>
                            </div>
                            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                                <div
                                    role="group"
                                    aria-label="Tampilan"
                                    className="border-line-strong flex overflow-hidden rounded-xl border"
                                >
                                    {(
                                        [
                                            ['card', 'Kartu', LayoutGrid],
                                            ['list', 'Daftar harga', List],
                                        ] as const
                                    ).map(([key, label, Icon]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            aria-pressed={view === key}
                                            onClick={() => changeView(key)}
                                            className={cn(
                                                'inline-flex h-11 items-center gap-2 px-3.5 text-[15px] font-semibold md:px-4',
                                                view === key
                                                    ? 'bg-ink text-white'
                                                    : 'text-ink-soft bg-white',
                                            )}
                                        >
                                            <Icon
                                                className="size-[18px]"
                                                aria-hidden="true"
                                            />
                                            {label}
                                        </button>
                                    ))}
                                </div>
                                <label
                                    htmlFor="catalog-brand"
                                    className="sr-only"
                                >
                                    Merek
                                </label>
                                <select
                                    id="catalog-brand"
                                    value={filters.brand}
                                    onChange={(event) =>
                                        visit({ brand: event.target.value })
                                    }
                                    className={cn(
                                        selectClass,
                                        'flex-1 sm:max-w-48 sm:flex-none',
                                    )}
                                >
                                    <option value="">Semua merek</option>
                                    {brands.map((brand) => (
                                        <option
                                            key={brand.id}
                                            value={brand.kode}
                                        >
                                            {brand.kode}
                                        </option>
                                    ))}
                                </select>
                                <label
                                    htmlFor="catalog-sort"
                                    className="sr-only"
                                >
                                    Urutkan
                                </label>
                                <select
                                    id="catalog-sort"
                                    value={filters.sort || 'newest'}
                                    onChange={(event) =>
                                        visit({ sort: event.target.value })
                                    }
                                    className={cn(
                                        selectClass,
                                        'flex-1 sm:flex-none',
                                    )}
                                >
                                    <option value="newest">Terbaru</option>
                                    <option value="best_seller">
                                        Terlaris
                                    </option>
                                </select>
                            </div>
                        </div>

                        {items.length > 0 && view === 'card' && (
                            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-7 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
                                {items.map((product, index) => (
                                    <Fragment key={product.id}>
                                        <ProductCard product={product} />
                                        {index === STRIP_AFTER - 1 &&
                                            items.length > STRIP_AFTER && (
                                                <div className="bg-ink col-span-full grid overflow-hidden rounded-2xl text-white md:grid-cols-[300px_minmax(0,1fr)] md:rounded-[18px]">
                                                    <img
                                                        src="/cabang_2.jpeg"
                                                        alt="Toko Angga Jaya 2 di Curug"
                                                        loading="lazy"
                                                        className="h-40 w-full object-cover md:h-full md:min-h-[200px]"
                                                    />
                                                    <div className="flex flex-col items-start gap-5 p-6 md:flex-row md:items-center md:justify-between md:gap-7 md:px-9 md:py-8">
                                                        <div>
                                                            <h3 className="heading-tight text-2xl md:text-[28px]">
                                                                Stok di rak toko
                                                                lebih lengkap
                                                            </h3>
                                                            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-300 md:text-base">
                                                                Tidak semua
                                                                artikel sempat
                                                                difoto. Tanya
                                                                admin untuk
                                                                warna, ukuran
                                                                atau merek lain.
                                                            </p>
                                                        </div>
                                                        <a
                                                            href={whatsapp.link(
                                                                askText,
                                                            )}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={cn(
                                                                btn.wa,
                                                                'h-[52px] flex-none px-5',
                                                            )}
                                                        >
                                                            <MessageCircle
                                                                className="size-[18px]"
                                                                aria-hidden="true"
                                                            />
                                                            Tanya admin
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                    </Fragment>
                                ))}
                            </div>
                        )}

                        {items.length > 0 && view === 'list' && (
                            <PriceList products={items} />
                        )}

                        {items.length === 0 && (
                            <div className="border-line mt-7 grid items-center gap-6 border-y py-12 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8 md:py-14">
                                <div>
                                    <h3 className="heading-tight text-2xl md:text-[28px]">
                                        {filters.search
                                            ? 'Artikel tidak ditemukan'
                                            : 'Belum ada artikel di kategori ini'}
                                    </h3>
                                    <p className="text-ink-soft mt-2.5 text-base leading-relaxed">
                                        Artikelnya mungkin ada di toko tapi
                                        belum difoto. Tanyakan ke admin, atau
                                        lihat kategori lain.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2.5">
                                    <Link
                                        href="/products"
                                        className={cn(
                                            btn.outline,
                                            'h-[50px] px-5',
                                        )}
                                    >
                                        Lihat semua
                                    </Link>
                                    <a
                                        href={whatsapp.link(askText)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={cn(btn.wa, 'h-[50px] px-5')}
                                    >
                                        <MessageCircle
                                            className="size-[18px]"
                                            aria-hidden="true"
                                        />
                                        Tanya admin
                                    </a>
                                </div>
                            </div>
                        )}

                        <Pagination
                            currentPage={products.currentPage}
                            lastPage={products.lastPage}
                            hrefFor={hrefFor}
                        />
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
