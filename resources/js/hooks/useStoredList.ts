import {
    CART_EVENT,
    readCart,
    readWishlist,
    WISHLIST_EVENT,
} from '@/lib/storage';
import type { CartItem, WishlistItem } from '@/types/domain';
import { useEffect, useState } from 'react';

function useStoredList<T>(read: () => T[], event: string): T[] {
    const [items, setItems] = useState<T[]>([]);

    useEffect(() => {
        const sync = () => setItems(read());

        sync();
        globalThis.addEventListener('storage', sync);
        globalThis.addEventListener(event, sync);
        globalThis.addEventListener('focus', sync);

        return () => {
            globalThis.removeEventListener('storage', sync);
            globalThis.removeEventListener(event, sync);
            globalThis.removeEventListener('focus', sync);
        };
    }, [read, event]);

    return items;
}

/** Isi keranjang dari localStorage, ikut berubah saat `cart:updated`. */
export const useCartItems = (): CartItem[] =>
    useStoredList(readCart, CART_EVENT);

/** Isi wishlist dari localStorage, ikut berubah saat `wishlist:updated`. */
export const useWishlistItems = (): WishlistItem[] =>
    useStoredList(readWishlist, WISHLIST_EVENT);
