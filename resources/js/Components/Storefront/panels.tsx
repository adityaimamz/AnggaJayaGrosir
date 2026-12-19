import { createContext, useContext, type ReactNode } from 'react';

/** Panel samping bawaan toko (satu `<dialog>` dipakai bergantian). */
export type PanelKind = 'menu' | 'search' | 'favorites' | 'cart';

export interface CustomPanel {
    title: ReactNode;
    body: ReactNode;
}

export type PanelState =
    | { kind: PanelKind }
    | ({ kind: 'custom' } & CustomPanel);

export interface PanelApi {
    open: (panel: PanelKind | CustomPanel) => void;
    close: () => void;
}

export const PanelContext = createContext<PanelApi>({
    open: () => undefined,
    close: () => undefined,
});

/** Buka/tutup panel keranjang, favorit, cari, menu, atau panel kustom. */
export const usePanels = () => useContext(PanelContext);
