import ImageLightbox from '@/Components/ImageLightbox';
import type { Banner } from '@/types/domain';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';

interface BannerCarouselProps {
    banners: Pick<Banner, 'id' | 'image_url'>[];
}

/**
 * Spanduk katalog (gambar dari menu Spanduk admin). Berganti otomatis tiap
 * 6 detik kecuali pengguna memilih "kurangi animasi"; klik untuk memperbesar.
 */
export default function BannerCarousel({
    banners,
}: Readonly<BannerCarouselProps>) {
    const [index, setIndex] = useState(0);
    const [zoomed, setZoomed] = useState(false);
    const count = banners.length;

    useEffect(() => {
        if (count < 2 || zoomed) {
            return;
        }
        if (
            globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }
        const timer = globalThis.setInterval(
            () => setIndex((current) => (current + 1) % count),
            6000,
        );

        return () => globalThis.clearInterval(timer);
    }, [count, zoomed]);

    if (count === 0) {
        return null;
    }

    const current = banners[Math.min(index, count - 1)];
    const go = (next: number) => setIndex((next + count) % count);

    return (
        <div className="bg-tile relative overflow-hidden rounded-2xl md:rounded-[18px]">
            <button
                type="button"
                onClick={() => setZoomed(true)}
                aria-label={`Perbesar spanduk ${index + 1}`}
                className="block h-[180px] w-full cursor-zoom-in sm:h-[240px] lg:h-[300px]"
            >
                <img
                    key={current.id}
                    src={current.image_url}
                    alt={`Spanduk ${index + 1} dari ${count}`}
                    className="size-full object-cover"
                />
            </button>
            {count > 1 && (
                <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-white p-1 md:right-4 md:bottom-4">
                    <button
                        type="button"
                        onClick={() => go(index - 1)}
                        aria-label="Spanduk sebelumnya"
                        className="flex size-10 items-center justify-center rounded-full"
                    >
                        <ChevronLeft
                            className="size-[18px]"
                            aria-hidden="true"
                        />
                    </button>
                    <span className="min-w-10 text-center text-sm font-bold tabular-nums">
                        {index + 1} / {count}
                    </span>
                    <button
                        type="button"
                        onClick={() => go(index + 1)}
                        aria-label="Spanduk berikutnya"
                        className="flex size-10 items-center justify-center rounded-full"
                    >
                        <ChevronRight
                            className="size-[18px]"
                            aria-hidden="true"
                        />
                    </button>
                </div>
            )}
            <ImageLightbox
                src={current.image_url}
                alt={`Spanduk ${index + 1}`}
                isOpen={zoomed}
                onClose={() => setZoomed(false)}
            />
        </div>
    );
}
