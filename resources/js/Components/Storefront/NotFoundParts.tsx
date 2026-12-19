import Icon from '@/Components/Storefront/Icon';
import { catalogUrl } from '@/lib/shop';
import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

/** Kotak cari (`.lookup`) yang membuka katalog dengan kata kunci. */
export function CatalogSearch({
    initial = '',
}: Readonly<{ initial?: string }>) {
    const [query, setQuery] = useState(initial);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.visit(catalogUrl({ search: query.trim() || null }));
    };

    return (
        <form className="lost-search" role="search" onSubmit={submit}>
            <label className="lookup">
                <Icon name="Search" />
                <input
                    type="search"
                    aria-label="Cari di katalog"
                    placeholder="Cari produk atau merek..."
                    value={query}
                    maxLength={100}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </label>
        </form>
    );
}
