import Breadcrumb from '@/Components/store/Breadcrumb';
import ProductCard from '@/Components/store/ProductCard';
import SearchBox from '@/Components/store/SearchBox';
import PublicLayout from '@/Layouts/PublicLayout';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { ProductNotFoundProps } from '@/types/domain';
import { Head, Link } from '@inertiajs/react';
import { ChevronRight, MessageCircle } from 'lucide-react';

export default function ProductNotFound({
    keyword,
    suggestions,
}: Readonly<ProductNotFoundProps>) {
    const whatsapp = useWhatsapp();
    const message = `Halo Admin Angga Jaya, saya mencari artikel "${keyword}" dari tautan ini: ${globalThis.location?.href ?? ''}. Apakah masih ada?`;

    return (
        <PublicLayout>
            <Head title="Artikel tidak ditemukan" />
            <div className="page-wrap pt-8 pb-20 md:pt-12 md:pb-28">
                <Breadcrumb
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Katalog', href: '/products' },
                        { label: 'Artikel tidak tersedia' },
                    ]}
                />
                <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
                    <div>
                        <p className="text-brand-ink text-[13px] font-bold">
                            Artikel tidak ditemukan
                        </p>
                        <h1 className="heading-tight mt-3 text-[36px] md:text-[56px]">
                            Artikel ini sudah tidak dijual, atau tautannya
                            berubah.
                        </h1>
                        <p className="text-ink-soft mt-4 max-w-[620px] text-[17px] leading-relaxed md:text-lg">
                            Stok grosir berganti cepat. Coba cari artikel
                            serupa, atau tanyakan ke admin apakah barangnya
                            masih ada di toko.
                        </p>
                        <div className="mt-8">
                            <SearchBox
                                initial={keyword}
                                label="Cari artikel serupa"
                                buttonLabel="Cari serupa"
                            />
                        </div>
                    </div>
                    <div className="border-line flex flex-col gap-4 rounded-[18px] border p-6 md:p-7">
                        <h2 className="heading-tight text-2xl">
                            Tanyakan ke admin
                        </h2>
                        <p className="text-ink-soft text-[15px]">
                            Pesan sudah berisi tautan artikel ini.
                        </p>
                        <div className="bg-paper text-ink-soft rounded-xl px-5 py-4 text-[15px] leading-relaxed break-words">
                            {message}
                        </div>
                        <a
                            href={whatsapp.link(message)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(btn.wa, 'h-[54px]')}
                        >
                            <MessageCircle
                                className="size-5"
                                aria-hidden="true"
                            />
                            Kirim ke WhatsApp admin
                        </a>
                    </div>
                </div>

                {suggestions.length > 0 && (
                    <section className="mt-16 md:mt-24">
                        <div className="border-ink flex items-end justify-between gap-6 border-b pb-5">
                            <h2 className="heading-tight text-[28px] md:text-4xl">
                                Masih tersedia di katalog
                            </h2>
                            <Link
                                href="/products"
                                className="hover:text-brand-hover inline-flex h-11 items-center gap-1.5 font-bold"
                            >
                                Semua artikel
                                <ChevronRight
                                    className="size-[18px]"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>
                        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-7">
                            {suggestions.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PublicLayout>
    );
}
