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
import type { AdminHomeCategoriesProps } from '@/types/admin';
import type { HomeCategoryItem } from '@/types/domain';
import {
    notifyActionError,
    notifyCreated,
    notifyDeleted,
    notifyStatusChanged,
    notifyUpdated,
} from '@/utils/notify';
import { Head, router, useForm } from '@inertiajs/react';
import { Info, LayoutGrid, Pencil, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

type ModalState = { mode: 'create' } | { mode: 'edit'; item: HomeCategoryItem };

export default function HomeCategories({
    homeCategories,
    categoryOptions,
    landingLimit,
}: AdminHomeCategoriesProps) {
    useFlashErrorToast();

    const [modal, setModal] = useState<ModalState | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<HomeCategoryItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const activeCount = homeCategories.filter((item) => item.isActive).length;
    const nextSortOrder = useMemo(
        () =>
            homeCategories.reduce(
                (max, item) => Math.max(max, item.sortOrder),
                0,
            ) + 1,
        [homeCategories],
    );

    const toggleActive = (item: HomeCategoryItem) => {
        router.post(
            route('admin.home-categories.update', item.id),
            {
                _method: 'PUT',
                title: item.title,
                category_id: item.categoryId,
                sort_order: item.sortOrder,
                is_active: !item.isActive,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    notifyStatusChanged('Kategori utama', !item.isActive),
                onError: () =>
                    notifyActionError('mengubah status', 'kategori utama'),
            },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.home-categories.destroy', deleteTarget.id), {
            preserveScroll: true,
            onSuccess: () => {
                setDeleteTarget(null);
                notifyDeleted('Kategori utama');
            },
            onError: () => notifyActionError('menghapus', 'kategori utama'),
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Kategori Utama" />

            <PageHeader
                title="Kategori Utama"
                description={`Kartu kategori di beranda. ${activeCount} aktif, beranda menampilkan maksimal ${landingLimit}.`}
                action={
                    <button
                        type="button"
                        onClick={() => setModal({ mode: 'create' })}
                        className={primaryButtonClass}
                    >
                        <Plus className="h-4 w-4" /> Tambah Kategori Utama
                    </button>
                }
            />

            {activeCount > landingLimit ? (
                <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                        Ada {activeCount} kategori aktif. Hanya {landingLimit}{' '}
                        teratas (menurut urutan) yang tampil di beranda.
                    </span>
                </div>
            ) : null}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {homeCategories.map((item) => (
                    <div
                        key={item.id}
                        className="bg-surface-container-lowest overflow-hidden rounded-2xl border border-black/5 shadow-sm"
                    >
                        <div className="bg-surface-container relative aspect-[4/3]">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="text-on-surface-variant flex h-full items-center justify-center text-sm">
                                    Belum ada gambar
                                </div>
                            )}
                            {!item.hasCustomImage && item.imageUrl ? (
                                <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-1 text-[11px] font-semibold text-white">
                                    Foto cadangan: produk terbaru
                                </span>
                            ) : null}
                        </div>
                        <div className="space-y-3 p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="text-on-surface truncate font-bold">
                                        {item.title}
                                    </h3>
                                    <p className="text-on-surface-variant truncate text-xs">
                                        {item.categoryName
                                            ? `Kategori: ${item.categoryName} · ${item.productCount} produk aktif`
                                            : 'Belum ditautkan ke kategori'}
                                    </p>
                                </div>
                                <StatusPill
                                    active={item.isActive}
                                    onClick={() => toggleActive(item)}
                                />
                            </div>
                            <div className="flex items-center justify-between gap-2">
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
                    </div>
                ))}

                {homeCategories.length === 0 && (
                    <div className="bg-surface-container-lowest text-on-surface-variant col-span-full rounded-2xl border border-black/5 py-12 text-center">
                        <LayoutGrid className="mx-auto mb-3 h-12 w-12 opacity-20" />
                        <p className="font-semibold">
                            Belum ada kategori utama.
                        </p>
                        <p className="text-sm">
                            Tambahkan hingga {landingLimit} kategori untuk
                            beranda.
                        </p>
                    </div>
                )}
            </div>

            {modal ? (
                <HomeCategoryFormModal
                    key={modal.mode === 'edit' ? modal.item.id : 'create'}
                    modal={modal}
                    categoryOptions={categoryOptions}
                    nextSortOrder={nextSortOrder}
                    onClose={() => setModal(null)}
                />
            ) : null}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Kategori Utama"
                description={
                    deleteTarget
                        ? `"${deleteTarget.title}" akan dihapus dari beranda. Kategori produk aslinya tidak ikut terhapus.`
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

function HomeCategoryFormModal({
    modal,
    categoryOptions,
    nextSortOrder,
    onClose,
}: {
    modal: ModalState;
    categoryOptions: AdminHomeCategoriesProps['categoryOptions'];
    nextSortOrder: number;
    onClose: () => void;
}) {
    const editing = modal.mode === 'edit' ? modal.item : null;

    const { data, setData, post, processing, errors } = useForm({
        _method: editing ? 'PUT' : 'POST',
        title: editing?.title ?? '',
        category_id: editing?.categoryId ? String(editing.categoryId) : '',
        image_file: null as File | null,
        remove_image: false,
        sort_order: String(editing?.sortOrder ?? nextSortOrder),
        is_active: editing?.isActive ?? true,
    });

    const selectCategory = (value: string) => {
        const option = categoryOptions.find((c) => String(c.id) === value);
        setData((form) => ({
            ...form,
            category_id: value,
            title:
                form.title.trim() === '' && option ? option.name : form.title,
        }));
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const url = editing
            ? route('admin.home-categories.update', editing.id)
            : route('admin.home-categories.store');

        post(url, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                if (editing) {
                    notifyUpdated('Kategori utama');
                } else {
                    notifyCreated('Kategori utama');
                }
            },
            onError: () =>
                notifyActionError(
                    editing ? 'memperbarui' : 'menambahkan',
                    'kategori utama',
                ),
        });
    };

    return (
        <AppModal
            open
            title={editing ? 'Edit Kategori Utama' : 'Tambah Kategori Utama'}
            description="Kartu kategori yang tampil di beranda."
            onClose={onClose}
            maxWidthClass="max-w-lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <FormField
                    label="Tautkan ke kategori produk"
                    error={errors.category_id}
                    hint="Pengunjung yang mengklik kartu diarahkan ke katalog kategori ini."
                >
                    <select
                        value={data.category_id}
                        onChange={(event) => selectCategory(event.target.value)}
                        className={inputClass}
                    >
                        <option value="">Tidak ditautkan</option>
                        {categoryOptions.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </FormField>

                <FormField label="Judul kartu" required error={errors.title}>
                    <input
                        value={data.title}
                        maxLength={60}
                        required
                        onChange={(event) =>
                            setData('title', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>

                <FormField
                    label="Thumbnail"
                    error={errors.image_file}
                    hint={
                        editing && !editing.hasCustomImage
                            ? 'Saat ini memakai foto cadangan dari produk terbaru di kategori ini. Unggah gambar untuk menggantinya.'
                            : 'Opsional. Bila kosong, dipakai foto produk terbaru di kategori ini. JPG/PNG/WebP maks. 5 MB.'
                    }
                >
                    <ImagePicker
                        file={data.image_file}
                        onFileChange={(file) => setData('image_file', file)}
                        currentUrl={editing?.imageUrl ?? null}
                        removeChecked={data.remove_image}
                        onRemoveChange={
                            editing?.hasCustomImage
                                ? (value) => setData('remove_image', value)
                                : undefined
                        }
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
