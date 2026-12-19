import Icon from '@/Components/Storefront/Icon';
import { CatalogSearch } from '@/Components/Storefront/NotFoundParts';
import { ContactBand } from '@/Components/Storefront/Sections';
import { storeLayout } from '@/Layouts/StoreLayout';
import { Head, Link } from '@inertiajs/react';

/** 404 umum toko (App\Support\StorefrontNotFound::page). */
export default function NotFound() {
    return (
        <section className="wrap subpage lost">
            <Head title="Halaman tidak ditemukan" />
            <div className="reviews-heading">
                <p className="kicker">Halaman tidak ditemukan</p>
                <h1>
                    Halaman ini <em>tidak ada</em>
                </h1>
                <p>
                    Tautan mungkin sudah berubah atau salah ketik. Cari produk
                    di katalog, atau kembali ke beranda.
                </p>
            </div>
            <CatalogSearch />
            <div className="cta">
                <Link className="btn primary" href="/products">
                    Lihat katalog <Icon name="ArrowRight" />
                </Link>
                <Link className="btn outline" href="/">
                    Ke beranda
                </Link>
            </div>
            <ContactBand
                title="Tidak menemukan yang dicari?"
                text="Tanyakan langsung ke admin Angga Jaya lewat WhatsApp."
                label="Tanya admin"
                message="Halo Admin Angga Jaya, saya mencari produk tetapi halamannya tidak ditemukan."
            />
        </section>
    );
}

NotFound.layout = storeLayout;
