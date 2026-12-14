import {
    readCart,
    readWishlist,
    writeCart,
    writeWishlist,
} from '@/lib/storage';
import type {
    CartItem,
    ProductSummary,
    ProductVariant,
    WishlistItem,
} from '@/types/domain';

/**
 * Label varian yang juga dipakai server untuk mencocokkan harga
 * (WhatsappCheckoutController): nilai opsi digabung " / ".
 */
export function variantLabelOf(
    product: Pick<ProductSummary, 'variantTypes'>,
    variant: ProductVariant | undefined,
): string {
    if (!variant) {
        return 'Default';
    }

    return (
        product.variantTypes
            .map((type) => variant.options[type] ?? '')
            .filter(Boolean)
            .join(' / ') || 'Default'
    );
}

/** Daftar label varian unik, mis. ["M", "L", "XL"]. */
export function sizesOf(product: ProductSummary): string[] {
    return [
        ...new Set(
            product.variants
                .map((variant) => variantLabelOf(product, variant))
                .filter((label) => label !== 'Default'),
        ),
    ];
}

/**
 * Tambahkan beberapa baris sekaligus (satu per ukuran). Baris dengan produk
 * dan ukuran yang sama digabung: jumlah ditambah, harga ikut yang terbaru.
 */
export function addLinesToCart(lines: CartItem[]): void {
    const items = readCart();

    for (const line of lines) {
        const existing = items.find(
            (item) =>
                item.id === line.id && item.variantLabel === line.variantLabel,
        );

        if (existing) {
            existing.quantity += line.quantity;
            existing.price = line.price;
            existing.minQuantity = Math.max(
                Number(existing.minQuantity ?? 1),
                Number(line.minQuantity ?? 1),
            );
            existing.slug ??= line.slug;
            existing.categoryName ??= line.categoryName;
        } else {
            items.push(line);
        }
    }

    writeCart(items);
}

export function toWishlistItem(product: ProductSummary): WishlistItem {
    return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        image: product.image,
        minPrice: Number(product.minPrice),
        maxPrice: Number(product.maxPrice),
        categoryName: product.category?.name ?? '',
        unitLabel: product.unitLabel,
        sizes: sizesOf(product),
    };
}

/** Simpan/hapus dari wishlist. Mengembalikan status baru (true = tersimpan). */
export function toggleWishlist(product: ProductSummary): boolean {
    const items = readWishlist();
    const exists = items.some((item) => item.id === product.id);

    writeWishlist(
        exists
            ? items.filter((item) => item.id !== product.id)
            : [...items, toWishlistItem(product)],
    );

    return !exists;
}
