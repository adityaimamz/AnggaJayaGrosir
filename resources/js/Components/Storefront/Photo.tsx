import { categoryArtIndex, SHEETS, type SheetName } from '@/lib/shop';
import type { CSSProperties, ReactEventHandler, Ref } from 'react';

/** Satu ubin dari lembar ilustrasi 3×2 desain (kelas `.photo`). */
export function SpritePhoto({
    index,
    sheet = 'kategori',
}: Readonly<{ index: number; sheet?: SheetName }>) {
    const x = index % 3;
    const y = Math.floor(index / 3);
    const style = {
        '--x': `${-100 * x}%`,
        '--y': `${-100 * y}%`,
        '--ox': `${((x + 0.5) * 100) / 3}%`,
        '--oy': `${(y + 0.5) * 50}%`,
    } as CSSProperties;

    return (
        <span className="photo" style={style}>
            <img src={SHEETS[sheet]} alt="" />
        </span>
    );
}

/** Foto asli (produk, unggahan admin) memenuhi ubin persegi `.photo`. */
export function ImagePhoto({
    src,
    alt = '',
    eager = false,
    onLoad,
    imgRef,
}: Readonly<{
    src: string | null | undefined;
    alt?: string;
    eager?: boolean;
    onLoad?: ReactEventHandler<HTMLImageElement>;
    imgRef?: Ref<HTMLImageElement>;
}>) {
    return (
        <span className="photo">
            {src && (
                <img
                    ref={imgRef}
                    className="customPic"
                    src={src}
                    alt={alt}
                    loading={eager ? undefined : 'lazy'}
                    decoding="async"
                    onLoad={onLoad}
                />
            )}
        </span>
    );
}

/**
 * Foto kategori: unggahan admin, lalu ilustrasi bawaan desain, lalu foto
 * produk terbaru di kategori itu.
 */
export function CategoryPhoto({
    slug,
    customUrl,
    fallbackUrl,
}: Readonly<{
    slug: string | null | undefined;
    customUrl?: string | null;
    fallbackUrl?: string | null;
}>) {
    if (customUrl) return <ImagePhoto src={customUrl} />;

    const art = categoryArtIndex(slug);

    return art === null ? (
        <ImagePhoto src={fallbackUrl} />
    ) : (
        <SpritePhoto index={art} />
    );
}
