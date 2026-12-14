/**
 * Kelas tombol bersama storefront (Arah A2): sudut 12px, tinggi min. 44px.
 * Gabungkan dengan ukuran/padding di tempat pemakaian.
 */
const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const btn = {
    /** Aksi utama netral (Tambah ke keranjang, Lanjut). */
    ink: `${base} bg-ink text-white hover:bg-ink-soft`,
    /** Aksi merek (Lihat katalog). */
    brand: `${base} bg-brand text-white hover:bg-brand-hover`,
    /** Semua tombol WhatsApp: hijau #15803D agar lolos kontras. */
    wa: `${base} bg-wa text-white hover:bg-wa-hover`,
    /** Tombol bergaris. */
    outline: `${base} border border-line-strong bg-white text-ink hover:border-ink`,
} as const;
