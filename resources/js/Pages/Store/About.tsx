import Icon from '@/Components/Storefront/Icon';
import { Branches } from '@/Components/Storefront/Sections';
import { HashLink } from '@/Components/Storefront/SiteParts';
import { useSite } from '@/hooks/useSite';
import { storeLayout } from '@/Layouts/StoreLayout';
import { Head, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import tokoPhoto from '../../../store/images/toko.webp';

const BRAND = 'Angga Jaya';

/** "Kenal lebih dekat dengan Angga Jaya" → baris baru sebelum "dengan", "Angga Jaya" miring. */
function AboutTitle({ title }: Readonly<{ title: string }>) {
    const emphasize = (text: string): ReactNode => {
        const at = text.lastIndexOf(BRAND);
        if (at < 0) return text;

        return (
            <>
                {text.slice(0, at)}
                <em>{BRAND}</em>
                {text.slice(at + BRAND.length)}
            </>
        );
    };
    const at = title.indexOf(' dengan ');

    if (at < 0) return <h1>{emphasize(title)}</h1>;

    return (
        <h1>
            {title.slice(0, at)}
            <br />
            {emphasize(title.slice(at + 1))}
        </h1>
    );
}

export default function About() {
    const { about } = useSite();

    return (
        <section className="wrap subpage" data-view="tentang-kami">
            <Head title={about.title} />
            <div className="about-story">
                <div>
                    <p className="kicker">
                        <Icon name="Store" />
                        Tentang kami
                    </p>
                    <AboutTitle title={about.title} />
                    {about.body && <p>{about.body}</p>}
                    <Link className="btn primary" href="/products">
                        Jelajahi katalog
                        <Icon name="ArrowRight" />
                    </Link>
                </div>
                <img
                    src={about.imageUrl ?? tokoPhoto}
                    alt="Toko Angga Jaya di Jatiuwung"
                />
            </div>
            <div className="service">
                <div>
                    <Icon name="Tags" />
                    <h3>Harga per kemasan</h3>
                    <p>
                        Cek harga dan satuan tiap produk sebelum memilih ukuran.
                    </p>
                </div>
                <div>
                    <Icon name="PackageCheck" />
                    <h3>Stok dicek langsung</h3>
                    <p>
                        Admin memastikan ukuran dan warna tersedia sebelum Anda
                        membayar.
                    </p>
                </div>
                <div>
                    <Icon name="Truck" />
                    <h3>Kargo pilihan Anda</h3>
                    <p>
                        Kami kemas pesanan di toko dan kirim lewat ekspedisi
                        pilihan Anda.
                    </p>
                </div>
            </div>
            <Branches />
            <div className="faq">
                <h2>Pertanyaan umum</h2>
                <div>
                    <details open>
                        <summary>Berapa minimal pembelian?</summary>
                        <p>
                            Tergantung produk, biasanya satu lusin atau setengah
                            lusin. Cek satuan pada detail produk.
                        </p>
                    </details>
                    <details>
                        <summary>Bagaimana cara memesan?</summary>
                        <p>
                            Pilih produk dan ukuran, isi data pengiriman, lalu
                            kirim invoice ke WhatsApp admin.{' '}
                            <HashLink href="/#pesan">
                                Lihat panduan lengkap
                            </HashLink>
                        </p>
                    </details>
                    <details>
                        <summary>Bagaimana cara cek ongkir?</summary>
                        <p>
                            Kirim kota tujuan dan nama kargo pilihan lewat{' '}
                            <Link href="/hubungi-kami">Hubungi Kami</Link>.
                            Admin akan mengecek biayanya.
                        </p>
                    </details>
                    <details>
                        <summary>Apakah saya bisa belanja langsung?</summary>
                        <p>
                            Bisa. Kunjungi toko Jatiuwung atau Curug. Hubungi
                            admin untuk memastikan jam kunjungan.
                        </p>
                    </details>
                </div>
            </div>
        </section>
    );
}

About.layout = storeLayout;
