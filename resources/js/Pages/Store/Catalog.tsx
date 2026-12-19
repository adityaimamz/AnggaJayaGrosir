import Icon from '@/Components/Storefront/Icon';
import ProductCard from '@/Components/Storefront/ProductCard';
import SortDropdown from '@/Components/Storefront/SortDropdown';
import { storeLayout } from '@/Layouts/StoreLayout';
import { catalogUrl } from '@/lib/shop';
import type { CatalogPageProps, CatalogSort } from '@/types/domain';
import { Head, Link, router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Satu grup filter (Kategori / Merek): nilai = slug atau kode merek. */
interface FilterGroup {
    key: 'category' | 'brand';
    title: string;
    heading: string;
    label: string;
    /** Jumlah pilihan yang tampil sebagai chip sebelum "Lihat semua". */
    visible: number;
    options: { value: string; name: string }[];
}

interface Selection {
    category: string[];
    brand: string[];
}

/** React 18 belum mengenal atribut `popover`; ditulis langsung. */
const POPOVER = { popover: 'auto' } as Record<string, string>;

type PopoverElement = HTMLDivElement & {
    showPopover: () => void;
    hidePopover: () => void;
};

function isOpen(node: HTMLElement | null) {
    try {
        return Boolean(node?.matches(':popover-open'));
    } catch {
        return false;
    }
}

export default function Catalog({
    products,
    categories,
    brands,
    filters,
}: Readonly<CatalogPageProps>) {
    const [selected, setSelected] = useState<Selection>({
        category: filters.category,
        brand: filters.brand,
    });
    const [keyword, setKeyword] = useState(filters.search);
    const [sort, setSort] = useState<CatalogSort>(filters.sort);
    const [loading, setLoading] = useState(false);
    const [activeGroup, setActiveGroup] = useState<FilterGroup['key'] | null>(
        null,
    );
    const [pickerSearch, setPickerSearch] = useState('');
    const picker = useRef<PopoverElement>(null);
    const anchor = useRef<HTMLButtonElement | null>(null);
    /** Lewati pencarian berjeda (saat mount dan saat kata kunci dikosongkan reset). */
    const skipSearch = useRef(true);

    const items = products.data;
    const results = useRef<HTMLDivElement>(null);
    const lastPage = useRef(products.currentPage);

    // Pindah halaman: gulir ke awal daftar produk (bukan ke atas halaman).
    useEffect(() => {
        if (lastPage.current === products.currentPage) return;
        lastPage.current = products.currentPage;
        results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [products.currentPage]);

    const groups: FilterGroup[] = [
        {
            key: 'category',
            title: 'Kategori produk',
            heading: 'Kategori',
            label: 'kategori',
            visible: 6,
            options: categories.map((category) => ({
                value: category.slug,
                name: category.name,
            })),
        },
        {
            key: 'brand',
            title: 'Merek',
            heading: 'Merek',
            label: 'merek',
            visible: 4,
            options: brands
                .map((brand) => ({ value: brand.kode, name: brand.kode }))
                .sort((a, b) => a.name.localeCompare(b.name, 'id')),
        },
    ];

    const visit = useCallback(
        (next: Selection, search: string, nextSort: CatalogSort) => {
            router.get(
                catalogUrl({
                    category: next.category,
                    brand: next.brand,
                    search: search.trim(),
                    sort: nextSort,
                }),
                {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    only: ['products', 'filters'],
                    onStart: () => setLoading(true),
                    onFinish: () => setLoading(false),
                },
            );
        },
        [],
    );

    // Cari langsung saat mengetik (jeda ~300 ms).
    useEffect(() => {
        if (skipSearch.current) {
            skipSearch.current = false;
            return;
        }
        const timer = window.setTimeout(
            () => visit(selected, keyword, sort),
            300,
        );

        return () => window.clearTimeout(timer);
        // Hanya kata kunci yang memicu jeda; filter lain langsung dikirim.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [keyword]);

    const update = (next: Selection) => {
        setSelected(next);
        visit(next, keyword, sort);
    };

    const toggle = (group: FilterGroup, value: string | null) => {
        const current = selected[group.key];
        const values =
            value === null
                ? []
                : current.includes(value)
                  ? current.filter((item) => item !== value)
                  : [...current, value];

        update({ ...selected, [group.key]: values });
    };

    const reset = () => {
        if (keyword !== '') skipSearch.current = true;
        setKeyword('');
        setSelected({ category: [], brand: [] });
        visit({ category: [], brand: [] }, '', sort);
    };

    const positionPicker = useCallback(() => {
        const node = picker.current;
        const button = anchor.current;
        if (!node || !button) return;

        if (innerWidth <= 650) {
            node.style.left = '0px';
            node.style.top = 'auto';
            return;
        }
        const rect = button.getBoundingClientRect();
        node.style.left =
            Math.max(
                10,
                Math.min(rect.left, innerWidth - node.offsetWidth - 12),
            ) + 'px';
        node.style.top =
            Math.max(
                12,
                Math.min(
                    rect.bottom + 10,
                    innerHeight - node.offsetHeight - 14,
                ),
            ) + 'px';
    }, []);

    useEffect(() => {
        const onResize = () => {
            if (isOpen(picker.current)) positionPicker();
        };
        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, [positionPicker]);

    // Posisi ulang setelah isi popover berubah (tinggi berbeda).
    useEffect(() => {
        if (activeGroup && isOpen(picker.current)) positionPicker();
    }, [activeGroup, pickerSearch, items, positionPicker]);

    const openPicker = (group: FilterGroup, button: HTMLButtonElement) => {
        anchor.current = button;
        setActiveGroup(group.key);
        setPickerSearch('');
        picker.current?.showPopover();
        requestAnimationFrame(() => {
            positionPicker();
            picker.current
                ?.querySelector<HTMLInputElement>('input')
                ?.focus({ preventScroll: true });
        });
    };

    const closePicker = () => {
        picker.current?.hidePopover();
        anchor.current?.focus({ preventScroll: true });
    };

    const pageUrl = (page: number) => {
        const base = catalogUrl({
            category: filters.category,
            brand: filters.brand,
            search: filters.search,
            sort: filters.sort,
        });

        if (page <= 1) return base;

        return `${base}${base.includes('?') ? '&' : '?'}page=${page}`;
    };

    const group = groups.find((item) => item.key === activeGroup) ?? null;
    const pickerTerm = pickerSearch.trim().toLocaleLowerCase('id');
    const pickerOptions = group
        ? group.options.filter((option) =>
              option.name.toLocaleLowerCase('id').includes(pickerTerm),
          )
        : [];

    return (
        <>
            <Head title="Katalog grosir" />
            <section className="wrap subpage" data-view="produk">
                <div className="catalog-banner">
                    <div>
                        <p className="kicker">Koleksi Angga Jaya</p>
                        <h1>
                            Katalog <em>grosir</em>
                        </h1>
                        <label className="lookup">
                            <Icon name="Search" />
                            <input
                                type="search"
                                id="keyword"
                                placeholder="Cari produk atau merek..."
                                aria-label="Cari di katalog"
                                maxLength={100}
                                value={keyword}
                                onChange={(event) =>
                                    setKeyword(event.target.value)
                                }
                            />
                        </label>
                    </div>
                    <span className="packing shelf"></span>
                </div>
                <div id="catalogMount">
                    <section className="wrap catalog full" id="katalog">
                        <div className="title">
                            <h2 id="listing">Semua produk</h2>
                            <SortDropdown
                                value={sort}
                                onChange={(next) => {
                                    setSort(next);
                                    visit(selected, keyword, next);
                                }}
                            />
                        </div>
                        <aside id="brandTools">
                            {groups
                                .filter((item) => item.options.length)
                                .map((item) => {
                                    const chosen = selected[item.key];
                                    const chips = item.options.filter(
                                        (option, index) =>
                                            index < item.visible ||
                                            chosen.includes(option.value),
                                    );

                                    return (
                                        <section key={item.key}>
                                            <div className="row">
                                                <h3>{item.heading}</h3>
                                                <button
                                                    type="button"
                                                    className="more"
                                                    aria-label={`Lihat semua ${item.label}`}
                                                    aria-controls="picker"
                                                    onClick={(event) =>
                                                        openPicker(
                                                            item,
                                                            event.currentTarget,
                                                        )
                                                    }
                                                >
                                                    Lihat semua
                                                    <Icon name="ChevronRight" />
                                                </button>
                                            </div>
                                            <div className="chips">
                                                <button
                                                    type="button"
                                                    className="chip"
                                                    aria-pressed={
                                                        !chosen.length
                                                    }
                                                    onClick={() =>
                                                        toggle(item, null)
                                                    }
                                                >
                                                    {item.key === 'category'
                                                        ? 'Semua'
                                                        : 'Semua merek'}
                                                </button>
                                                {chips.map((option) => (
                                                    <button
                                                        type="button"
                                                        key={option.value}
                                                        className="chip"
                                                        aria-pressed={chosen.includes(
                                                            option.value,
                                                        )}
                                                        onClick={() =>
                                                            toggle(
                                                                item,
                                                                option.value,
                                                            )
                                                        }
                                                    >
                                                        {option.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </section>
                                    );
                                })}
                            <button type="button" id="reset" onClick={reset}>
                                Hapus filter
                            </button>
                        </aside>
                        <div
                            id="picker"
                            {...POPOVER}
                            aria-label="Filter produk"
                            ref={picker}
                        >
                            <div id="pickerBody">
                                {group && (
                                    <>
                                        <div className="row filterHead">
                                            <button
                                                type="button"
                                                className="icon"
                                                aria-label="Kembali ke pilihan filter"
                                                onClick={closePicker}
                                            >
                                                <Icon name="ArrowLeft" />
                                            </button>
                                            <h3>{group.title}</h3>
                                        </div>
                                        <label className="lookup">
                                            <Icon name="Search" />
                                            <input
                                                type="search"
                                                aria-label={`Cari ${group.label}`}
                                                placeholder={`Cari ${group.label}...`}
                                                value={pickerSearch}
                                                onChange={(event) =>
                                                    setPickerSearch(
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </label>
                                        <div className="options">
                                            {!pickerTerm && (
                                                <button
                                                    type="button"
                                                    className="option"
                                                    aria-pressed={
                                                        !selected[group.key]
                                                            .length
                                                    }
                                                    onClick={() =>
                                                        toggle(group, null)
                                                    }
                                                >
                                                    Semua {group.label}
                                                    <span>
                                                        <Icon name="Check" />
                                                    </span>
                                                </button>
                                            )}
                                            {pickerOptions.map((option) => (
                                                <button
                                                    type="button"
                                                    key={option.value}
                                                    className="option"
                                                    aria-pressed={selected[
                                                        group.key
                                                    ].includes(option.value)}
                                                    onClick={() =>
                                                        toggle(
                                                            group,
                                                            option.value,
                                                        )
                                                    }
                                                >
                                                    {option.name}
                                                    <span>
                                                        <Icon name="Check" />
                                                    </span>
                                                </button>
                                            ))}
                                            {!pickerOptions.length &&
                                                pickerTerm && (
                                                    <p>
                                                        Tidak ada hasil. Coba
                                                        kata lain.
                                                    </p>
                                                )}
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="row pickerFoot">
                                <button
                                    type="button"
                                    id="clearGroup"
                                    onClick={() =>
                                        group &&
                                        update({ ...selected, [group.key]: [] })
                                    }
                                >
                                    Hapus pilihan
                                </button>
                                <button
                                    type="button"
                                    className="btn primary"
                                    id="applyFilters"
                                    onClick={() =>
                                        picker.current?.hidePopover()
                                    }
                                >
                                    Lihat {products.total} produk
                                </button>
                            </div>
                        </div>

                        <div id="resultsCount" ref={results}>
                            {products.total} produk
                        </div>
                        <div
                            id="products"
                            aria-live="polite"
                            aria-busy={loading || undefined}
                        >
                            {items.length ? (
                                items.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))
                            ) : (
                                <div className="no-match">
                                    <h3>Produk tidak ditemukan</h3>
                                    <p>
                                        Coba kata lain atau ubah filter merek
                                        dan kategori.
                                    </p>
                                    <button
                                        type="button"
                                        className="btn outline"
                                        id="clearAll"
                                        onClick={reset}
                                    >
                                        Hapus filter
                                    </button>
                                </div>
                            )}
                        </div>
                        <Pagination
                            current={products.currentPage}
                            last={products.lastPage}
                            url={pageUrl}
                            onStart={() => setLoading(true)}
                            onFinish={() => setLoading(false)}
                        />
                    </section>
                </div>
            </section>
        </>
    );
}

/**
 * Nomor halaman yang tampil (null = "…"), mis. 1–10 … 28 29 di halaman awal,
 * 1 2 … 13–17 … 28 29 di tengah, 1 2 … 20–29 di akhir.
 */
function pageWindow(current: number, last: number): (number | null)[] {
    const range = (from: number, to: number) =>
        Array.from({ length: to - from + 1 }, (_, i) => from + i);

    if (last <= 12) return range(1, last);
    if (current <= 7) return [...range(1, 10), null, last - 1, last];
    if (current >= last - 6) return [1, 2, null, ...range(last - 9, last)];

    return [
        1,
        2,
        null,
        ...range(current - 2, current + 2),
        null,
        last - 1,
        last,
    ];
}

function Pagination({
    current,
    last,
    url,
    onStart,
    onFinish,
}: Readonly<{
    current: number;
    last: number;
    url: (page: number) => string;
    onStart: () => void;
    onFinish: () => void;
}>) {
    if (last <= 1) return null;

    const visit = {
        preserveState: true,
        preserveScroll: true,
        only: ['products'],
        onStart,
        onFinish,
    };

    const step = (
        page: number,
        label: string,
        icon: 'ChevronLeft' | 'ChevronRight',
    ) => {
        const disabled = page < 1 || page > last;
        const content =
            icon === 'ChevronLeft' ? (
                <>
                    <Icon name={icon} /> {label}
                </>
            ) : (
                <>
                    {label} <Icon name={icon} />
                </>
            );

        return disabled ? (
            <span className="btn outline" aria-disabled="true">
                {content}
            </span>
        ) : (
            <Link className="btn outline" href={url(page)} {...visit}>
                {content}
            </Link>
        );
    };

    return (
        <div className="pager" role="navigation" aria-label="Halaman produk">
            <div className="pages">
                {pageWindow(current, last).map((page, i) =>
                    page === null ? (
                        <span
                            key={`gap-${i}`}
                            className="gap"
                            aria-hidden="true"
                        >
                            …
                        </span>
                    ) : (
                        <Link
                            key={page}
                            href={url(page)}
                            aria-label={`Halaman ${page}`}
                            aria-current={page === current ? 'page' : undefined}
                            {...visit}
                        >
                            {page}
                        </Link>
                    ),
                )}
            </div>
            <div className="pagerSteps">
                {step(current - 1, 'Sebelumnya', 'ChevronLeft')}
                {step(current + 1, 'Selanjutnya', 'ChevronRight')}
            </div>
        </div>
    );
}

Catalog.layout = storeLayout;
