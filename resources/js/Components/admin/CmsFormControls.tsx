import InputError from '@/Components/InputError';
import { PageProps } from '@/types';
import { notifyError } from '@/utils/notify';
import { usePage } from '@inertiajs/react';
import { ImagePlus } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

/** Kelas input bersama halaman CMS admin (gaya dialog "Konten toko" di desain). */
export const inputClass =
    'focus:border-primary w-full rounded-[10px] border border-[#ccd9d3] bg-white p-[11px] text-sm text-on-surface focus:outline-none';

export const primaryButtonClass =
    'bg-primary hover:bg-primary-hover flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-[23px] py-3 text-sm font-extrabold text-white transition-colors active:scale-[0.97] disabled:cursor-default disabled:opacity-45';

export const secondaryButtonClass =
    'text-primary hover:bg-primary-fixed rounded-xl px-4 py-2 text-sm font-bold transition-colors';

export function FormField({
    label,
    error,
    required = false,
    hint,
    children,
}: {
    label: string;
    error?: string;
    required?: boolean;
    hint?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="text-on-surface mb-1.5 block text-sm font-bold">
                {label}
                {required ? <span className="text-red-600"> *</span> : null}
            </label>
            {children}
            {hint ? (
                <p className="text-on-surface-variant mt-1.5 text-xs">{hint}</p>
            ) : null}
            <InputError className="mt-1" message={error} />
        </div>
    );
}

export function PageHeader({
    title,
    description,
    action,
}: {
    title: string;
    description?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="font-headline text-on-surface text-3xl font-extrabold">
                    {title}
                </h1>
                {description ? (
                    <p className="text-on-surface-variant mt-1 text-sm">
                        {description}
                    </p>
                ) : null}
            </div>
            {action}
        </div>
    );
}

/** Tombol status Aktif/Nonaktif bergaya pill (seperti halaman Spanduk). */
export function StatusPill({
    active,
    onClick,
}: {
    active: boolean;
    onClick?: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={
                active ? 'Klik untuk menonaktifkan' : 'Klik untuk mengaktifkan'
            }
            className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                active
                    ? 'bg-primary text-white'
                    : 'bg-surface-container text-on-surface-variant'
            }`}
        >
            {active ? 'Aktif' : 'Nonaktif'}
        </button>
    );
}

export function ActiveCheckbox({
    checked,
    onChange,
    label = 'Tampilkan di website',
}: {
    checked: boolean;
    onChange: (value: boolean) => void;
    label?: string;
}) {
    return (
        <label className="flex cursor-pointer items-center gap-2">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="text-primary focus:ring-primary h-4 w-4 rounded border-gray-300"
            />
            <span className="text-on-surface text-sm font-medium">{label}</span>
        </label>
    );
}

/** URL pratinjau untuk File yang dipilih; dibersihkan saat file berganti. */
export function useObjectUrl(file: File | null): string | null {
    const [url, setUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!file) {
            setUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return url;
}

/**
 * Pemilih satu gambar dengan pratinjau. `currentUrl` = gambar tersimpan.
 * Bila `onRemoveChange` diberikan, tampil opsi "hapus gambar".
 */
export function ImagePicker({
    file,
    onFileChange,
    currentUrl,
    removeChecked,
    onRemoveChange,
    accept = 'image/png,image/jpeg,image/webp',
    previewClassName = 'aspect-[4/3] w-40',
    imageClassName = 'object-cover',
    tileClassName = 'bg-surface-container',
    required = false,
}: {
    file: File | null;
    onFileChange: (file: File | null) => void;
    currentUrl?: string | null;
    removeChecked?: boolean;
    onRemoveChange?: (value: boolean) => void;
    accept?: string;
    previewClassName?: string;
    imageClassName?: string;
    tileClassName?: string;
    required?: boolean;
}) {
    const selectedUrl = useObjectUrl(file);
    const shownUrl =
        selectedUrl ?? (removeChecked ? null : (currentUrl ?? null));

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div
                className={`${previewClassName} ${tileClassName} flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/5`}
            >
                {shownUrl ? (
                    <img
                        src={shownUrl}
                        alt="Pratinjau"
                        className={`h-full w-full ${imageClassName}`}
                    />
                ) : (
                    <ImagePlus className="text-on-surface-variant h-8 w-8 opacity-30" />
                )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
                <input
                    type="file"
                    accept={accept}
                    required={required}
                    onChange={(event) =>
                        onFileChange(event.target.files?.[0] ?? null)
                    }
                    className="bg-surface-container file:bg-primary hover:file:bg-primary/90 w-full rounded-xl px-3 py-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-white focus:outline-none"
                />
                {onRemoveChange && currentUrl && !file ? (
                    <label className="flex cursor-pointer items-center gap-2">
                        <input
                            type="checkbox"
                            checked={removeChecked ?? false}
                            onChange={(event) =>
                                onRemoveChange(event.target.checked)
                            }
                            className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-600"
                        />
                        <span className="text-on-surface-variant text-sm">
                            Hapus gambar saat ini
                        </span>
                    </label>
                ) : null}
            </div>
        </div>
    );
}

/** Tampilkan flash.error dari server sebagai toast (pola halaman admin lama). */
export function useFlashErrorToast(): void {
    const { flash } = usePage<PageProps>().props;
    const flashError = flash?.error;

    useEffect(() => {
        if (flashError) {
            notifyError(flashError);
        }
    }, [flashError]);
}
