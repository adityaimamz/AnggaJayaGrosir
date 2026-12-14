import SearchBox from '@/Components/store/SearchBox';
import { useNavCategories } from '@/hooks/useSite';
import PublicLayout from '@/Layouts/PublicLayout';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, MessageCircle } from 'lucide-react';

const POPULAR = [
    { label: 'Katalog grosir', href: '/products' },
    { label: 'Best seller', href: '/products?sort=best_seller' },
    { label: 'Keranjang', href: '/cart' },
    { label: 'Testimoni', href: '/testimoni' },
    { label: 'Tentang Kami & alamat toko', href: '/tentang-kami' },
];

export default function NotFound() {
    const categories = useNavCategories();
    const whatsapp = useWhatsapp();

    return (
        <PublicLayout>
            <Head title="Halaman tidak ditemukan" />
            <div className="page-wrap pt-12 pb-20 md:pt-20 md:pb-28">
                <p className="text-brand-ink text-[13px] font-bold tabular-nums">
                    Galat 404
                </p>
                <h1 className="heading-tight mt-3 text-[44px] md:text-[72px]">
                    Halaman ini tidak ada.
                </h1>
                <p className="text-ink-soft mt-4 max-w-[620px] text-[17px] leading-relaxed md:text-lg">
                    Tautannya mungkin salah ketik atau sudah dipindah. Cari
                    artikel yang Anda maksud, atau mulai dari katalog.
                </p>
                <div className="mt-8 max-w-[640px]">
                    <SearchBox />
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                        href="/products"
                        className={cn(btn.brand, 'h-[52px] px-6')}
                    >
                        Lihat katalog
                    </Link>
                    <Link
                        href="/"
                        className={cn(btn.outline, 'border-ink h-[52px] px-6')}
                    >
                        Ke beranda
                    </Link>
                </div>

                <div className="mt-16 grid gap-12 md:mt-20 md:grid-cols-3">
                    <nav aria-label="Halaman yang sering dibuka">
                        <h2 className="heading-tight border-ink border-b pb-3 text-xl">
                            Sering dibuka
                        </h2>
                        {POPULAR.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="border-line hover:text-brand-hover flex min-h-12 items-center justify-between border-b font-semibold"
                            >
                                {item.label}
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        ))}
                    </nav>
                    {categories.length > 0 && (
                        <nav aria-label="Kategori utama">
                            <h2 className="heading-tight border-ink border-b pb-3 text-xl">
                                Kategori utama
                            </h2>
                            {categories.map((category) => (
                                <Link
                                    key={category.title}
                                    href={
                                        category.slug
                                            ? `/products?category=${encodeURIComponent(category.slug)}`
                                            : '/products'
                                    }
                                    className="border-line hover:text-brand-hover flex min-h-12 items-center justify-between border-b font-semibold"
                                >
                                    {category.title}
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            ))}
                        </nav>
                    )}
                    <div className="bg-paper flex flex-col gap-3 self-start rounded-[18px] p-6">
                        <h2 className="heading-tight text-xl">
                            Masih belum ketemu?
                        </h2>
                        <p className="text-ink-soft text-[15px] leading-relaxed">
                            Tanyakan langsung ke admin. Stok di toko lebih
                            banyak dari yang tampil di katalog.
                        </p>
                        <a
                            href={whatsapp.link(
                                'Halo Admin Angga Jaya, saya mencari artikel yang tidak ketemu di website.',
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(btn.wa, 'h-[50px]')}
                        >
                            <MessageCircle
                                className="size-5"
                                aria-hidden="true"
                            />
                            Tanya admin
                        </a>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
