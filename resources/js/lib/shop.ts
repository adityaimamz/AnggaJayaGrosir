import kategoriSheet from '../../store/images/kategori.webp';
import produkSheet from '../../store/images/produk.webp';

/** Lembar ilustrasi 3×2 dari desain (kategori dan contoh produk Cara Pesan). */
export const SHEETS = { kategori: kategoriSheet, produk: produkSheet } as const;
export type SheetName = keyof typeof SHEETS;

/**
 * Ilustrasi bawaan per kategori utama (urutan lembar kategori.webp:
 * CD Wanita, CD Pria, Bra, Produk Bayi, Handuk, Atasan & Singlet).
 * Dipakai bila admin belum mengunggah foto kategori.
 */
const CATEGORY_ART: Record<string, number> = {
    'celana-dalam-cewek': 0,
    'celana-dalam-cowok': 1,
    bra: 2,
    'produk-bayi': 3,
    handuk: 4,
    'oblong-atasan-tanktop': 5,
};

export function categoryArtIndex(slug: string | null | undefined) {
    return slug && slug in CATEGORY_ART ? CATEGORY_ART[slug] : null;
}

/** "Lusin" -> "lusin", "½ Lusin" -> "½ lusin" (untuk "/ lusin", "2 lusin"). */
export function unitOf(label: string | null | undefined): string {
    return (label || 'Lusin').toLocaleLowerCase('id');
}

/** "1 (½ lusin)" atau "2 (lusin)" agar tidak terbaca sebagai pecahan campuran. */
export function formatQtyUnit(
    quantity: number,
    pack: string | null | undefined,
): string {
    return `${quantity} (${unitOf(pack)})`;
}

/** 6285133842871 -> "+62 851-3384-2871" (format tampilan desain). */
export function phoneIntl(number: string): string {
    const digits = number.replace(/\D/g, '');

    return '+' + digits.replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4');
}

interface CatalogQuery {
    category?: string[] | string | null;
    brand?: string[] | string | null;
    search?: string | null;
    sort?: string | null;
}

/** URL katalog /products dengan filter (daftar dipisah koma). */
export function catalogUrl(query: CatalogQuery = {}): string {
    const params = new URLSearchParams();
    const join = (value: string[] | string | null | undefined) =>
        Array.isArray(value) ? value.join(',') : (value ?? '');

    const category = join(query.category);
    const brand = join(query.brand);

    if (query.search) params.set('search', query.search);
    if (category) params.set('category', category);
    if (brand) params.set('brand', brand);
    if (query.sort && query.sort !== 'best') params.set('sort', query.sort);

    const text = params.toString().replaceAll('%2C', ',');

    return '/products' + (text ? `?${text}` : '');
}

export const productUrl = (slug: string) => `/product/${slug}`;

/** Pesan WhatsApp bawaan untuk tombol "Chat WhatsApp". */
export const CHAT_MESSAGE =
    'Halo Admin Angga Jaya, saya ingin tanya stok dan harga grosir.';

/** Inisial nama untuk avatar testimoni, mis. "Rina A." -> "RA". */
export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}
