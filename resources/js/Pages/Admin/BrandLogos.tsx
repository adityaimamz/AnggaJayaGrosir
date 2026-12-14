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
import type { AdminBrandLogosProps, BrandLogoItem } from '@/types/domain';
import {
    notifyActionError,
    notifyCreated,
    notifyDeleted,
    notifyStatusChanged,
    notifyUpdated,
} from '@/utils/notify';
import { Head, router, useForm } from '@inertiajs/react';
import { Award, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

type ModalState = { mode: 'create' } | { mode: 'edit'; item: BrandLogoItem };

export default function BrandLogos({
    brandLogos,
    maxLogos,
}: AdminBrandLogosProps) {
    useFlashErrorToast();

    const [modal, setModal] = useState<ModalState | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<BrandLogoItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const limitReached = brandLogos.length >= maxLogos;
    const nextSortOrder = useMemo(
        () =>
            brandLogos.reduce((max, item) => Math.max(max, item.sortOrder), 0) +
            1,
        [brandLogos],
    );

    const toggleActive = (item: BrandLogoItem) => {
        router.post(
            route('admin.brand-logos.update', item.id),
            {
                _method: 'PUT',
                name: item.name,
                sort_order: item.sortOrder,
                is_active: !item.isActive,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    notifyStatusChanged('Logo merek', !item.isActive),
                onError: () =>
                    notifyActionError('mengubah status', 'logo merek'),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.brand-logos.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                notifyDeleted('Logo merek');
            },
            onError: () => notifyActionError('menghapus', 'logo merek'),
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Logo Merek" />

            <PageHeader
                title="Logo Merek"
                description={`Logo tampil berjalan di beranda, maksimal ${maxLogos}. Terpakai ${brandLogos.length}/${maxLogos}.`}
                action={
                    <button
                        type="button"
                        onClick={() => setModal({ mode: 'create' })}
                        disabled={limitReached}
                        title={
                            limitReached
                                ? `Sudah ${maxLogos} logo. Hapus salah satu untuk menambah.`
                                : undefined
                        }
                        className={primaryButtonClass}
                    >
                        <Plus className="h-4 w-4" /> Tambah Logo
                    </button>
                }
            />

            {limitReached ? (
                <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        Batas {maxLogos} logo sudah tercapai. Hapus salah satu
                        logo, atau edit logo yang ada untuk menggantinya.
                    </span>
                </div>
            ) : null}

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {brandLogos.map((item) => (
                    <div
                        key={item.id}
                        className="bg-surface-container-lowest overflow-hidden rounded-2xl border border-black/5 shadow-sm"
                    >
                        <div className="flex aspect-[3/2] items-center justify-center border-b border-black/5 bg-white p-4">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-full w-full object-contain"
                                />
                            ) : null}
                        </div>
                        <div className="space-y-2 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-on-surface truncate text-sm font-bold">
                                    {item.name}
                                </p>
                                <StatusPill
                                    active={item.isActive}
                                    onClick={() => toggleActive(item)}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-on-surface-variant text-xs font-semibold">
                                    Urutan: {item.sortOrder}
                                </span>
                                <div className="flex">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setModal({ mode: 'edit', item })
                                        }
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
                        </div>
                    </div>
                ))}

                {brandLogos.length === 0 && (
                    <div className="bg-surface-container-lowest text-on-surface-variant col-span-full rounded-2xl border border-black/5 py-12 text-center">
                        <Award className="mx-auto mb-3 h-12 w-12 opacity-20" />
                        <p className="font-semibold">Belum ada logo merek.</p>
                        <p className="text-sm">
                            Logo tampil berjalan di beranda, maksimal {maxLogos}
                            .
                        </p>
                    </div>
                )}
            </div>

            {modal ? (
                <BrandLogoFormModal
                    key={modal.mode === 'edit' ? modal.item.id : 'create'}
                    modal={modal}
                    nextSortOrder={nextSortOrder}
                    maxLogos={maxLogos}
                    onClose={() => setModal(null)}
                />
            ) : null}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Logo Merek"
                description={
                    deleteTarget
                        ? `Logo "${deleteTarget.name}" akan dihapus permanen dari beranda.`
                        : undefined
                }
                confirmLabel="Ya, Hapus"
                processing={deleting}
                danger
                onCancel={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}

function BrandLogoFormModal({
    modal,
    nextSortOrder,
    maxLogos,
    onClose,
}: {
    modal: ModalState;
    nextSortOrder: number;
    maxLogos: number;
    onClose: () => void;
}) {
    const editing = modal.mode === 'edit' ? modal.item : null;

    const { data, setData, post, processing, errors } = useForm({
        _method: editing ? 'PUT' : 'POST',
        name: editing?.name ?? '',
        image_file: null as File | null,
        sort_order: String(editing?.sortOrder ?? nextSortOrder),
        is_active: editing?.isActive ?? true,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = editing
            ? route('admin.brand-logos.update', editing.id)
            : route('admin.brand-logos.store');

        post(url, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                if (editing) {
                    notifyUpdated('Logo merek');
                } else {
                    notifyCreated('Logo merek');
                }
            },
            onError: () =>
                notifyActionError(
                    editing ? 'memperbarui' : 'menambahkan',
                    'logo merek',
                ),
        });
    };

    return (
        <AppModal
            open
            title={editing ? 'Edit Logo Merek' : 'Tambah Logo Merek'}
            description={`Logo tampil berjalan di beranda, maksimal ${maxLogos}.`}
            onClose={onClose}
            maxWidthClass="max-w-lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <FormField label="Nama merek" required error={errors.name}>
                    <input
                        value={data.name}
                        maxLength={80}
                        required
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <FormField
                    label="Logo"
                    required={!editing}
                    error={errors.image_file}
                    hint={
                        editing
                            ? 'Biarkan kosong jika tidak ingin mengganti logo. JPG/PNG/WebP maks. 2 MB.'
                            : 'JPG/PNG/WebP maks. 2 MB. Logo berlatar putih tampil paling rapi.'
                    }
                >
                    <ImagePicker
                        file={data.image_file}
                        onFileChange={(file) => setData('image_file', file)}
                        currentUrl={editing?.imageUrl ?? null}
                        required={!editing}
                        previewClassName="aspect-[3/2] w-40 p-2"
                        tileClassName="bg-white"
                        imageClassName="object-contain"
                    />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                    <FormField label="Urutan" error={errors.sort_order}>
                        <input
                            type="number"
                            min={0}
                            max={9999}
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
                        {processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
            </form>
        </AppModal>
    );
}
