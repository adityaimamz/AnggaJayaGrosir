import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
    currentPage: number;
    lastPage: number;
    /** Membuat URL untuk nomor halaman tertentu (filter tetap terbawa). */
    hrefFor: (page: number) => string;
}

/** Paginasi A2: Sebelumnya · Halaman x dari y · Berikutnya. */
export default function Pagination({
    currentPage,
    lastPage,
    hrefFor,
}: Readonly<PaginationProps>) {
    if (lastPage <= 1) {
        return null;
    }

    const disabled =
        'inline-flex h-11 items-center gap-2 font-semibold text-slate-400';
    const active =
        'inline-flex h-11 items-center gap-2 font-bold hover:text-brand-hover';

    return (
        <nav
            aria-label="Halaman"
            className="border-ink mt-12 flex items-center justify-between border-t pt-5 tabular-nums md:mt-14"
        >
            {currentPage > 1 ? (
                <Link href={hrefFor(currentPage - 1)} className={active}>
                    <ChevronLeft className="size-[18px]" aria-hidden="true" />
                    Sebelumnya
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    <ChevronLeft className="size-[18px]" aria-hidden="true" />
                    Sebelumnya
                </span>
            )}
            <span className="text-ink-soft text-sm md:text-[15px]">
                Halaman <strong className="text-ink">{currentPage}</strong> dari{' '}
                {lastPage}
            </span>
            {currentPage < lastPage ? (
                <Link href={hrefFor(currentPage + 1)} className={active}>
                    Berikutnya
                    <ChevronRight className="size-[18px]" aria-hidden="true" />
                </Link>
            ) : (
                <span className={disabled} aria-disabled="true">
                    Berikutnya
                    <ChevronRight className="size-[18px]" aria-hidden="true" />
                </span>
            )}
        </nav>
    );
}
