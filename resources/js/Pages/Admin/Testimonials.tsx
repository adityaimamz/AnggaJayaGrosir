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
import type { AdminTestimonialsProps } from '@/types/admin';
import type { TestimonialItem } from '@/types/domain';
import {
    notifyActionError,
    notifyCreated,
    notifyDeleted,
    notifyStatusChanged,
    notifyUpdated,
} from '@/utils/notify';
import { Head, router, useForm } from '@inertiajs/react';
import { MessageSquareQuote, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

type ModalState = { mode: 'create' } | { mode: 'edit'; item: TestimonialItem };

function initials(name: string): string {
    return (
        name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? '')
            .join('') || '?'
    );
}

export default function Testimonials({ testimonials }: AdminTestimonialsProps) {
    useFlashErrorToast();

    const [modal, setModal] = useState<ModalState | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const activeCount = testimonials.filter((item) => item.isActive).length;
    const nextSortOrder = useMemo(
        () =>
            testimonials.reduce(
                (max, item) => Math.max(max, item.sortOrder),
                0,
            ) + 1,
        [testimonials],
    );

    const toggleActive = (item: TestimonialItem) => {
        router.post(
            route('admin.testimonials.update', item.id),
            {
                _method: 'PUT',
                customer_name: item.customerName,
                shop_name: item.shopName,
                city_role: item.cityRole,
                review: item.review,
                sort_order: item.sortOrder,
                is_active: !item.isActive,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    notifyStatusChanged('Testimoni', !item.isActive),
                onError: () =>
                    notifyActionError('mengubah status', 'testimoni'),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.testimonials.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                notifyDeleted('Testimoni');
            },
            onError: () => notifyActionError('menghapus', 'testimoni'),
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Testimoni" />

            <PageHeader
                title="Testimoni"
                description={`${testimonials.length} testimoni, ${activeCount} tampil di website. Isi hanya dengan ulasan pelanggan asli.`}
                action={
                    <button
                        type="button"
                        onClick={() => setModal({ mode: 'create' })}
                        className={primaryButtonClass}
                    >
                        <Plus className="h-4 w-4" /> Tambah Testimoni
                    </button>
                }
            />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {testimonials.map((item) => (
                    <div
                        key={item.id}
                        className="bg-surface-container-lowest flex flex-col gap-4 rounded-2xl border border-black/5 p-5 shadow-sm"
                    >
                        <div className="flex items-start gap-3">
                            {item.photoUrl ? (
                                <img
                                    src={item.photoUrl}
                                    alt={item.customerName}
                                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <div className="bg-surface-container text-on-surface-variant flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                                    {initials(item.customerName)}
                                </div>
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="text-on-surface truncate font-bold">
                                    {item.customerName}
                                </p>
                                <p className="text-on-surface-variant truncate text-xs">
                                    {[item.shopName, item.cityRole]
                                        .filter(Boolean)
                                        .join(' · ') || '-'}
                                </p>
                            </div>
                            <StatusPill
                                active={item.isActive}
                                onClick={() => toggleActive(item)}
                            />
                        </div>
                        <p className="text-on-surface line-clamp-4 flex-1 text-sm">
                            “{item.review}”
                        </p>
                        <div className="flex items-center justify-between border-t border-black/5 pt-3">
                            <span className="text-on-surface-variant text-xs font-semibold">
                                Urutan: {item.sortOrder}
                            </span>
                            <div className="flex gap-1">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setModal({ mode: 'edit', item })
                                    }
                                    className="text-on-surface-variant hover:bg-surface-container rounded-lg p-2"
                                    title="Edit"
                                >
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(item)}
                                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                    title="Hapus"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {testimonials.length === 0 && (
                    <div className="bg-surface-container-lowest text-on-surface-variant col-span-full rounded-2xl border border-black/5 py-12 text-center">
                        <MessageSquareQuote className="mx-auto mb-3 h-12 w-12 opacity-20" />
                        <p className="font-semibold">Belum ada testimoni.</p>
                        <p className="text-sm">
                            Bagian testimoni di website disembunyikan sampai ada
                            testimoni aktif.
                        </p>
                    </div>
                )}
            </div>

            {modal ? (
                <TestimonialFormModal
                    key={modal.mode === 'edit' ? modal.item.id : 'create'}
                    modal={modal}
                    nextSortOrder={nextSortOrder}
                    onClose={() => setModal(null)}
                />
            ) : null}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Testimoni"
                description={
                    deleteTarget
                        ? `Testimoni dari ${deleteTarget.customerName} akan dihapus permanen.`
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

function TestimonialFormModal({
    modal,
    nextSortOrder,
    onClose,
}: {
    modal: ModalState;
    nextSortOrder: number;
    onClose: () => void;
}) {
    const editing = modal.mode === 'edit' ? modal.item : null;

    const { data, setData, post, processing, errors } = useForm({
        _method: editing ? 'PUT' : 'POST',
        customer_name: editing?.customerName ?? '',
        shop_name: editing?.shopName ?? '',
        city_role: editing?.cityRole ?? '',
        review: editing?.review ?? '',
        photo_file: null as File | null,
        remove_photo: false,
        sort_order: String(editing?.sortOrder ?? nextSortOrder),
        is_active: editing?.isActive ?? true,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = editing
            ? route('admin.testimonials.update', editing.id)
            : route('admin.testimonials.store');

        post(url, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                if (editing) {
                    notifyUpdated('Testimoni');
                } else {
                    notifyCreated('Testimoni');
                }
            },
            onError: () =>
                notifyActionError(
                    editing ? 'memperbarui' : 'menambahkan',
                    'testimoni',
                ),
        });
    };

    return (
        <AppModal
            open
            title={editing ? 'Edit Testimoni' : 'Tambah Testimoni'}
            onClose={onClose}
            maxWidthClass="max-w-lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <FormField
                    label="Nama pelanggan"
                    required
                    error={errors.customer_name}
                >
                    <input
                        value={data.customer_name}
                        maxLength={80}
                        required
                        onChange={(event) =>
                            setData('customer_name', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Nama toko" error={errors.shop_name}>
                        <input
                            value={data.shop_name}
                            maxLength={120}
                            onChange={(event) =>
                                setData('shop_name', event.target.value)
                            }
                            className={inputClass}
                        />
                    </FormField>
                    <FormField label="Kota / peran" error={errors.city_role}>
                        <input
                            value={data.city_role}
                            maxLength={120}
                            placeholder="Contoh: Reseller, Bandung"
                            onChange={(event) =>
                                setData('city_role', event.target.value)
                            }
                            className={inputClass}
                        />
                    </FormField>
                </div>

                <FormField label="Ulasan" required error={errors.review}>
                    <textarea
                        value={data.review}
                        maxLength={1000}
                        rows={5}
                        required
                        onChange={(event) =>
                            setData('review', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <FormField
                    label="Foto pelanggan"
                    error={errors.photo_file}
                    hint="Opsional. Bila kosong, ditampilkan inisial nama. JPG/PNG/WebP maks. 5 MB."
                >
                    <ImagePicker
                        file={data.photo_file}
                        onFileChange={(file) => setData('photo_file', file)}
                        currentUrl={editing?.photoUrl ?? null}
                        removeChecked={data.remove_photo}
                        onRemoveChange={
                            editing
                                ? (value) => setData('remove_photo', value)
                                : undefined
                        }
                        previewClassName="aspect-square w-24"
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
