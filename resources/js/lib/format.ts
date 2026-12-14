/** Rp59.000 (tanpa spasi, pemisah ribuan titik) sesuai board A2. */
export function formatRupiah(value: number): string {
    return `Rp${Math.round(value).toLocaleString('id-ID')}`;
}
