import type { CartItem, WishlistItem } from '@/types/domain';

export const CART_KEY = 'cart_items';
export const WISHLIST_KEY = 'wishlist_items';
export const CART_EVENT = 'cart:updated';
export const WISHLIST_EVENT = 'wishlist:updated';

function readList<T>(key: string): T[] {
    try {
        const raw = localStorage.getItem(key);
        const parsed: unknown = raw ? JSON.parse(raw) : [];

        return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
        return [];
    }
}

function writeList<T>(key: string, event: string, items: T[]): void {
    localStorage.setItem(key, JSON.stringify(items));
    globalThis.dispatchEvent(new Event(event));
}

export const readCart = (): CartItem[] => readList<CartItem>(CART_KEY);

/** Simpan keranjang lalu kirim `cart:updated` agar header ikut sinkron. */
export const writeCart = (items: CartItem[]): void =>
    writeList(CART_KEY, CART_EVENT, items);

export const readWishlist = (): WishlistItem[] =>
    readList<WishlistItem>(WISHLIST_KEY);

/** Simpan wishlist lalu kirim `wishlist:updated`. */
export const writeWishlist = (items: WishlistItem[]): void =>
    writeList(WISHLIST_KEY, WISHLIST_EVENT, items);
