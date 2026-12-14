import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';

/** Kotak cari bergaris bawah yang membuka katalog dengan kata kunci. */
export default function SearchBox({
    initial = '',
    label = 'Cari artikel',
    buttonLabel = 'Cari',
}: Readonly<{ initial?: string; label?: string; buttonLabel?: string }>) {
    const id = useId();
    const [query, setQuery] = useState(initial);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const search = query.trim();
        router.get('/products', search ? { search } : {});
    };

    return (
        <form
            role="search"
            onSubmit={submit}
            className="border-ink flex items-center gap-3 border-b-2"
        >
            <Search
                className="text-muted size-6 flex-none"
                aria-hidden="true"
            />
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <input
                id={id}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama artikel atau merek"
                className="text-ink h-14 min-w-0 flex-1 border-0 bg-transparent px-0 text-[17px] font-medium outline-none focus:ring-0 md:h-16 md:text-xl"
            />
            <button
                type="submit"
                className={cn(btn.ink, 'h-[46px] flex-none px-5')}
            >
                {buttonLabel}
            </button>
        </form>
    );
}
