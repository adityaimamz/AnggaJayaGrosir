import { Link } from '@inertiajs/react';
import { Fragment } from 'react';

export interface Crumb {
    label: string;
    href?: string;
}

/** Breadcrumb abu-abu kecil; item terakhir tanpa tautan. */
export default function Breadcrumb({ items }: Readonly<{ items: Crumb[] }>) {
    return (
        <nav aria-label="Breadcrumb" className="text-muted text-sm">
            {items.map((item, index) => (
                <Fragment key={`${item.label}-${index}`}>
                    {index > 0 && (
                        <span aria-hidden="true" className="mx-1.5">
                            /
                        </span>
                    )}
                    {item.href ? (
                        <Link
                            href={item.href}
                            className="hover:text-brand-hover"
                        >
                            {item.label}
                        </Link>
                    ) : (
                        <span aria-current="page">{item.label}</span>
                    )}
                </Fragment>
            ))}
        </nav>
    );
}
