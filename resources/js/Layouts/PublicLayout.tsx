import Footer from '@/Components/Footer';
import Navbar from '@/Components/Navbar';
import AnnouncementBar from '@/Components/store/AnnouncementBar';
import type { ReactNode } from 'react';

interface PublicLayoutProps {
    children: ReactNode;
    /** Sembunyikan footer, mis. halaman dengan bar aksi menempel di mobile. */
    hideFooter?: boolean;
    /** Beri ruang di bawah untuk bar aksi yang menempel di mobile. */
    mobileBarSpace?: boolean;
}

export default function PublicLayout({
    children,
    hideFooter = false,
    mobileBarSpace = false,
}: Readonly<PublicLayoutProps>) {
    return (
        <div
            className={`text-ink flex min-h-screen flex-col bg-white font-sans ${mobileBarSpace ? 'max-lg:pb-[80px]' : ''}`}
        >
            <a
                href="#konten"
                className="focus:bg-ink sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:px-4 focus:py-2 focus:text-white"
            >
                Langsung ke konten
            </a>
            <AnnouncementBar />
            <Navbar />
            <main id="konten" className="flex-1">
                {children}
            </main>
            {!hideFooter && <Footer />}
        </div>
    );
}
