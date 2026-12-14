import AppModal from '@/Components/AppModal';
import {
    ActiveCheckbox,
    FormField,
    ImagePicker,
    PageHeader,
    StatusPill,
    inputClass,
    primaryButtonClass,
    secondaryButtonClass,
    useFlashErrorToast,
} from '@/Components/admin/CmsFormControls';
import ConfirmDialog from '@/Components/ui/confirm-dialog';
import AdminLayout from '@/Layouts/AdminLayout';
import type { AdminShipmentProofsProps } from '@/types/admin';
import type { ShipmentProofItem } from '@/types/domain';
import {
    notifyActionError,
    notifyDeleted,
    notifyError,
    notifyStatusChanged,
    notifySuccess,
    notifyUpdated,
} from '@/utils/notify';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Truck, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';

const MAX_FILES = 12;

export default function ShipmentProofs({
    shipmentProofs,
}: AdminShipmentProofsProps) {
    useFlashErrorToast();

    const [createOpen, setCreateOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<ShipmentProofItem | null>(
        null,
    );
    const [deleteTarget, setDeleteTarget] = useState<ShipmentProofItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const activeCount = shipmentProofs.filter((item) => item.isActive).length;

    const toggleActive = (item: ShipmentProofItem) => {
        router.post(
            route('admin.shipment-proofs.update', item.id),
            {
                _method: 'PUT',
                caption: item.caption,
                sort_order: item.sortOrder,
                is_active: !item.isActive,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    notifyStatusChanged('Foto galeri', !item.isActive),
                onError: () =>
                    notifyActionError('mengubah status', 'foto galeri'),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.shipment-proofs.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                notifyDeleted('Foto galeri');
            },
            onError: () => notifyActionError('menghapus', 'foto galeri'),
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Galeri Pengiriman" />

            <PageHeader
                title="Galeri Pengiriman"
                description={`Foto bukti pengiriman di halaman Testimoni. ${shipmentProofs.length} foto, ${activeCount} tampil.`}
                action={
                    <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className={primaryButtonClass}
                    >
                        <Plus className="h-4 w-4" /> Unggah Foto
                    </button>
                }
            />

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {shipmentProofs.map((item) => (
                    <div
                        key={item.id}
                        className="bg-surface-container-lowest overflow-hidden rounded-2xl border border-black/5 shadow-sm"
                    >
                        <div className="bg-surface-container aspect-square">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.caption ?? 'Foto pengiriman'}
                                    className="h-full w-full object-cover"
                                    loading="lazy"
                                />
                            ) : null}
                        </div>
                        <div className="space-y-2 p-3">
                            <p
                                className="text-on-surface line-clamp-2 min-h-[2.5rem] text-xs"
                                title={item.caption ?? undefined}
                            >
                                {item.caption || (
                                    <span className="text-on-surface-variant italic">
                                        Tanpa keterangan
                                    </span>
                                )}
                            </p>
                            <div className="flex items-center justify-between gap-1">
                                <StatusPill
                                    active={item.isActive}
                                    onClick={() => toggleActive(item)}
                                />
                                <div className="flex">
                                    <button
                                        type="button"
                                        onClick={() => setEditTarget(item)}
                                        className="text-on-surface-variant hover:bg-surface-container rounded-lg p-1.5"
                                        title="Edit"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(item)}
                                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                                        title="Hapus"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                            <p className="text-on-surface-variant text-[11px] font-semibold">
                                Urutan: {item.sortOrder}
                            </p>
                        </div>
                    </div>
                ))}

                {shipmentProofs.length === 0 && (
                    <div className="bg-surface-container-lowest text-on-surface-variant col-span-full rounded-2xl border border-black/5 py-12 text-center">
                        <Truck className="mx-auto mb-3 h-12 w-12 opacity-20" />
                        <p className="font-semibold">
                            Belum ada foto pengiriman.
                        </p>
                        <p className="text-sm">
                            Unggah hingga {MAX_FILES} foto sekaligus.
                        </p>
                    </div>
                )}
            </div>

            {createOpen ? (
                <UploadModal onClose={() => setCreateOpen(false)} />
            ) : null}

            {editTarget ? (
                <EditModal
                    key={editTarget.id}
                    item={editTarget}
                    onClose={() => setEditTarget(null)}
                />
            ) : null}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Foto Galeri"
                description="Foto ini akan dihapus permanen dari galeri."
                confirmLabel="Ya, Hapus"
                processing={deleting}
                danger
                onCancel={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}

function UploadModal({ onClose }: { onClose: () => void }) {
    const { data, setData, post, processing, errors, progress } = useForm({
        image_files: [] as File[],
        caption: '',
        is_active: true,
    });
    const errorBag = errors as Partial<Record<string, string>>;
    const fileError =
        errorBag.image_files ??
        Object.entries(errorBag).find(([key]) =>
            key.startsWith('image_files.'),
        )?.[1];

    const previews = useMemo(
        () => data.image_files.map((file) => URL.createObjectURL(file)),
        [data.image_files],
    );
    useEffect(
        () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
        [previews],
    );

    const addFiles = (list: FileList | null) => {
        if (!list) return;
        const merged = [...data.image_files, ...Array.from(list)];
        if (merged.length > MAX_FILES) {
            notifyError(
                `Maksimal ${MAX_FILES} foto sekali unggah. Foto berlebih diabaikan.`,
            );
        }
        setData('image_files', merged.slice(0, MAX_FILES));
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (data.image_files.length === 0) {
            notifyError('Pilih minimal 1 foto.');
            return;
        }
        const count = data.image_files.length;
        post(route('admin.shipment-proofs.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                notifySuccess(`${count} foto galeri berhasil ditambahkan.`);
            },
            onError: () => notifyActionError('mengunggah', 'foto galeri'),
        });
    };

    return (
        <AppModal
            open
            title="Unggah Foto Pengiriman"
            description={`Pilih hingga ${MAX_FILES} foto sekaligus. Semua foto mendapat keterangan yang sama.`}
            onClose={onClose}
            maxWidthClass="max-w-2xl"
        >
            <form onSubmit={submit} className="space-y-4">
                <FormField
                    label={`Foto (${data.image_files.length}/${MAX_FILES})`}
                    required
                    error={fileError}
                    hint="JPG/PNG/WebP maks. 5 MB per foto, otomatis dikonversi ke WebP."
                >
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        disabled={data.image_files.length >= MAX_FILES}
                        onChange={(event) => {
                            addFiles(event.target.files);
                            event.target.value = '';
                        }}
                        className="bg-surface-container file:bg-primary hover:file:bg-primary/90 w-full rounded-xl px-3 py-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-white focus:outline-none disabled:opacity-50"
                    />
                </FormField>

                {previews.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {previews.map((url, index) => (
                            <div
                                key={url}
                                className="bg-surface-container relative aspect-square overflow-hidden rounded-lg"
                            >
                                <img
                                    src={url}
                                    alt={`Foto ${index + 1}`}
                                    className="h-full w-full object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'image_files',
                                            data.image_files.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                                    title="Batalkan foto ini"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                ) : null}

                <FormField label="Keterangan" error={errors.caption}>
                    <input
                        value={data.caption}
                        maxLength={160}
                        placeholder="Contoh: Kiriman ke Medan via kargo"
                        onChange={(event) =>
                            setData('caption', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <ActiveCheckbox
                    checked={data.is_active}
                    onChange={(value) => setData('is_active', value)}
                />

                {progress ? (
                    <div className="bg-surface-container h-2 overflow-hidden rounded-full">
                        <div
                            className="bg-primary h-full transition-all"
                            style={{ width: `${progress.percentage ?? 0}%` }}
                        />
                    </div>
                ) : null}

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className={secondaryButtonClass}
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing || data.image_files.length === 0}
                        className={primaryButtonClass}
                    >
                        {processing
                            ? 'Mengunggah...'
                            : `Unggah ${data.image_files.length || ''} Foto`}
                    </button>
                </div>
            </form>
        </AppModal>
    );
}

function EditModal({
    item,
    onClose,
}: {
    item: ShipmentProofItem;
    onClose: () => void;
}) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        image_file: null as File | null,
        caption: item.caption ?? '',
        sort_order: String(item.sortOrder),
        is_active: item.isActive,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post(route('admin.shipment-proofs.update', item.id), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                notifyUpdated('Foto galeri');
            },
            onError: () => notifyActionError('memperbarui', 'foto galeri'),
        });
    };

    return (
        <AppModal
            open
            title="Edit Foto Galeri"
            onClose={onClose}
            maxWidthClass="max-w-lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <FormField
                    label="Ganti foto"
                    error={errors.image_file}
                    hint="Biarkan kosong jika tidak ingin mengganti foto."
                >
                    <ImagePicker
                        file={data.image_file}
                        onFileChange={(file) => setData('image_file', file)}
                        currentUrl={item.imageUrl}
                        previewClassName="aspect-square w-32"
                    />
                </FormField>

                <FormField label="Keterangan" error={errors.caption}>
                    <input
                        value={data.caption}
                        maxLength={160}
                        onChange={(event) =>
                            setData('caption', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="Urutan"
                        required
                        error={errors.sort_order}
                    >
                        <input
                            type="number"
                            min={0}
                            max={9999}
                            required
                            value={data.sort_order}
                            onChange={(event) =>
                                setData('sort_order', event.target.value)
                            }
                            className={inputClass}
                        />
                    </FormField>
                    <div className="flex items-end pb-2.5">
                        <ActiveCheckbox
                            checked={data.is_active}
                            onChange={(value) => setData('is_active', value)}
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className={secondaryButtonClass}
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className={primaryButtonClass}
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </AppModal>
    );
}
