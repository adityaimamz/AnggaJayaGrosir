import Icon from '@/Components/Storefront/Icon';
import { CatalogSearch } from '@/Components/Storefront/NotFoundParts';
import ProductCard from '@/Components/Storefront/ProductCard';
import { storeLayout } from '@/Layouts/StoreLayout';
import { useWhatsapp } from '@/lib/whatsapp';
import type { ProductNotFoundProps } from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** Tautan produk mati atau produk nonaktif (/product/{slug}, status 404). */
export default function ProductNotFound({
    keyword,
    suggestions,
}: Readonly<ProductNotFoundProps>) {
    const wa = useWhatsapp();
    const [link, setLink] = useState('');

    // Tautan halaman ini ikut dikirim ke admin agar mudah dicek.
    useEffect(() => setLink(window.location.href), []);

    const message = `Halo Admin Angga Jaya, apakah produk "${keyword}" masih tersedia?${link ? `\n${link}` : ''}`;

    return (
        <section className="wrap subpage lost">
            <Head title="Produk tidak ditemukan" />
            <div className="reviews-heading">
                <p className="kicker">Produk tidak ditemukan</p>
                <h1>
                    Produk ini <em>tidak tersedia</em>
                </h1>
                <p>
                    Produk mungkin sudah tidak dijual atau tautannya berubah.
                    Cari produk serupa, atau tanyakan stoknya ke admin.
                </p>
            </div>
            <CatalogSearch initial={keyword} />
            <div className="cta">
                <a
                    className="btn primary"
                    href={wa.link(message)}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Icon name="Wa" /> Tanyakan ke admin
                </a>
                <Link className="btn outline" href="/products">
                    Lihat katalog <Icon name="ArrowRight" />
                </Link>
            </div>
            {suggestions.length > 0 && (
                <div className="lost-products">
                    <div className="title">
                        <h2>Masih tersedia di katalog</h2>
                    </div>
                    <div id="products">
                        {suggestions.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

ProductNotFound.layout = storeLayout;
