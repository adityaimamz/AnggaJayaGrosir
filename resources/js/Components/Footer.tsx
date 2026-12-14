import {
    FacebookIcon,
    InstagramIcon,
    TiktokIcon,
} from '@/Components/store/SocialIcons';
import { useNavCategories, useSite } from '@/hooks/useSite';
import { useWhatsapp } from '@/lib/whatsapp';
import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

const NAV = [
    { label: 'Home', href: '/' },
    { label: 'Produk Katalog', href: '/products' },
    { label: 'Hubungi Kami', href: '/tentang-kami#hubungi' },
    { label: 'Testimoni', href: '/testimoni' },
    { label: 'Tentang Kami', href: '/tentang-kami' },
];

function SocialLink({
    href,
    label,
    children,
}: Readonly<{ href: string | null; label: string; children: ReactNode }>) {
    if (!href) {
        return null;
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex size-11 items-center justify-center rounded-full border border-slate-700 text-white transition-colors hover:border-white"
        >
            {children}
        </a>
    );
}

/** Footer gelap Arah A (tanpa email). Isi dari CMS `site.*`. */
export default function Footer() {
    const { footer, social, contact } = useSite();
    const categories = useNavCategories();
    const whatsapp = useWhatsapp();
    const hasSocial = Boolean(
        social.instagram || social.facebook || social.tiktok,
    );

    return (
        <footer className="bg-ink text-slate-300">
            <div className="page-wrap grid gap-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1.4fr] lg:gap-12 lg:pt-16">
                <div className="flex flex-col gap-[18px]">
                    <span className="self-start rounded-xl bg-white px-3.5 py-2.5">
                        <img
                            src="/logo%20AJ.png"
                            alt="Angga Jaya"
                            className="block h-10 w-auto"
                        />
                    </span>
                    {footer.description && (
                        <p className="max-w-[340px] text-[15px] leading-relaxed">
                            {footer.description}
                        </p>
                    )}
                    {hasSocial && (
                        <div className="flex gap-2.5">
                            <SocialLink
                                href={social.instagram}
                                label="Instagram"
                            >
                                <InstagramIcon />
                            </SocialLink>
                            <SocialLink href={social.facebook} label="Facebook">
                                <FacebookIcon />
                            </SocialLink>
                            <SocialLink href={social.tiktok} label="TikTok">
                                <TiktokIcon />
                            </SocialLink>
                        </div>
                    )}
                </div>

                <nav
                    aria-label="Navigasi"
                    className="flex flex-col gap-3 text-[15px]"
                >
                    <span className="mb-1 font-bold text-white">Navigasi</span>
                    {NAV.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="hover:text-white"
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {categories.length > 0 && (
                    <nav
                        aria-label="Kategori"
                        className="flex flex-col gap-3 text-[15px]"
                    >
                        <span className="mb-1 font-bold text-white">
                            Kategori
                        </span>
                        {categories.map((category) => (
                            <Link
                                key={category.title}
                                href={
                                    category.slug
                                        ? `/products?category=${encodeURIComponent(category.slug)}`
                                        : '/products'
                                }
                                className="hover:text-white"
                            >
                                {category.title}
                            </Link>
                        ))}
                    </nav>
                )}

                <div className="flex flex-col gap-3.5 text-[15px] leading-normal">
                    <span className="mb-1 font-bold text-white">
                        Hubungi kami
                    </span>
                    <a
                        href={whatsapp.link()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-white tabular-nums hover:underline"
                    >
                        WhatsApp {whatsapp.display}
                    </a>
                    {whatsapp.hours && <span>{whatsapp.hours}</span>}
                    {contact.branches.map((branch, index) => (
                        <span key={branch.name}>
                            Toko {index + 1}: {branch.address}
                        </span>
                    ))}
                </div>
            </div>
            <div className="page-wrap border-t border-slate-800 pt-5 pb-7 text-[13px] text-slate-400">
                © {new Date().getFullYear()} Angga Jaya Grosir
            </div>
        </footer>
    );
}
