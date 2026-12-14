import { cn } from '@/lib/utils';
import type { CSSProperties, ReactNode } from 'react';

interface MarqueeProps {
    children: ReactNode;
    /** Durasi satu putaran, detik. */
    duration?: number;
    gapClassName?: string;
    className?: string;
    label?: string;
}

/**
 * Teks/logo berjalan. Isi dirender dua kali agar putaran tanpa jeda; salinan
 * kedua disembunyikan dari pembaca layar. Berhenti saat disorot dan saat
 * pengguna memilih "kurangi animasi".
 */
export default function Marquee({
    children,
    duration = 40,
    gapClassName = 'gap-14 pr-14',
    className,
    label,
}: Readonly<MarqueeProps>) {
    const style: CSSProperties = { animationDuration: `${duration}s` };

    return (
        <div
            className={cn('overflow-hidden', className)}
            role={label ? 'region' : undefined}
            aria-label={label}
        >
            <div
                className="animate-marquee flex w-max hover:[animation-play-state:paused]"
                style={style}
            >
                <div className={cn('flex shrink-0 items-center', gapClassName)}>
                    {children}
                </div>
                <div
                    className={cn('flex shrink-0 items-center', gapClassName)}
                    aria-hidden="true"
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
