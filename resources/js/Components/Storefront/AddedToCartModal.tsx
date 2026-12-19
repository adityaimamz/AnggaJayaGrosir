import Icon from '@/Components/Storefront/Icon';
import { useEffect, useRef } from 'react';

export interface AddedToCartInfo {
    productName: string;
    quantity: number;
    unit: string;
}

interface AddedToCartModalProps {
    info: AddedToCartInfo | null;
    onContinue: () => void;
    onViewCart: () => void;
}

/** Pop-up ringkas konfirmasi produk berhasil masuk keranjang (tanpa daftar item). */
export default function AddedToCartModal({
    info,
    onContinue,
    onViewCart,
}: Readonly<AddedToCartModalProps>) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const continueRef = useRef<HTMLButtonElement>(null);
    const open = info !== null;

    useEffect(() => {
        const node = dialogRef.current;
        if (!node) return;

        if (open) {
            if (!node.open) node.showModal();
            continueRef.current?.focus({ preventScroll: true });
        } else if (node.open) {
            node.close();
        }
    }, [open]);

    const handleViewCart = () => {
        dialogRef.current?.close();
        onViewCart();
    };

    return (
        <dialog
            id="addedModal"
            ref={dialogRef}
            aria-labelledby="addedModalTitle"
            onClose={onContinue}
            onClick={(event) => {
                const node = dialogRef.current;
                if (!node || event.target !== node) return;
                const rect = node.getBoundingClientRect();
                if (
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom
                ) {
                    onContinue();
                }
            }}
        >
            {info && (
                <div className="addedBody">
                    <button
                        type="button"
                        className="icon addedClose"
                        aria-label="Tutup"
                        onClick={onContinue}
                    >
                        <Icon name="X" />
                    </button>
                    <span className="addedCheck" aria-hidden="true">
                        <Icon name="Check" />
                    </span>
                    <h2 id="addedModalTitle">Berhasil ditambahkan!</h2>
                    <p>
                        <strong>{info.productName}</strong> ({info.quantity}{' '}
                        {info.unit}) sudah masuk ke keranjang belanja.
                    </p>
                    <div className="addedActions">
                        <button
                            type="button"
                            className="btn primary"
                            ref={continueRef}
                            onClick={onContinue}
                        >
                            Lanjut belanja
                        </button>
                        <button
                            type="button"
                            className="btn outline"
                            onClick={handleViewCart}
                        >
                            Lihat keranjang
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
}
