import {
    ActiveCheckbox,
    FormField,
    ImagePicker,
    PageHeader,
    inputClass,
    primaryButtonClass,
    useFlashErrorToast,
} from '@/Components/admin/CmsFormControls';
import AdminLayout from '@/Layouts/AdminLayout';
import type { RawSiteSettings, SiteSettingsGroup } from '@/types/admin';
import type { AdminSiteSettingsProps } from '@/types/domain';
import { notifyActionError, notifySuccess } from '@/utils/notify';
import { Head, useForm, usePage } from '@inertiajs/react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';

const TABS: { key: SiteSettingsGroup; label: string; description: string }[] = [
    {
        key: 'announcement',
        label: 'Pengumuman',
        description: 'Teks berjalan di paling atas setiap halaman.',
    },
    {
        key: 'hero',
        label: 'Hero & Statistik',
        description: 'Bagian pembuka beranda: judul, foto, dan 3 angka.',
    },
    {
        key: 'contact',
        label: 'Kontak & Cabang',
        description:
            'Nomor WhatsApp, jam buka, dan alamat toko. Nomor WA dipakai untuk semua tombol WhatsApp.',
    },
    {
        key: 'social',
        label: 'Media Sosial',
        description:
            'Tautan media sosial. Ikon yang URL-nya kosong otomatis disembunyikan.',
    },
    {
        key: 'footer',
        label: 'Footer',
        description: 'Deskripsi singkat perusahaan di bagian bawah halaman.',
    },
    {
        key: 'about',
        label: 'Tentang Kami',
        description: 'Judul, isi profil, dan foto halaman Tentang Kami.',
    },
];

const MAX_ANNOUNCEMENTS = 6;
const MAX_BRANCHES = 4;

type ErrorBag = Partial<Record<string, string>>;

function isGroup(value: string | null): value is SiteSettingsGroup {
    return TABS.some((tab) => tab.key === value);
}

function saveOptions(label: string, onDone?: () => void) {
    return {
        preserveScroll: true,
        onSuccess: () => {
            onDone?.();
            notifySuccess(`Pengaturan ${label} berhasil disimpan.`);
        },
        onError: () => notifyActionError('menyimpan', `pengaturan ${label}`),
    };
}

export default function SiteSettings({
    settings,
    imageUrls,
}: AdminSiteSettingsProps) {
    useFlashErrorToast();
    const { url } = usePage();
    const raw = settings as unknown as RawSiteSettings;

    const [activeTab, setActiveTab] = useState<SiteSettingsGroup>(() => {
        const query = url.includes('?') ? url.slice(url.indexOf('?')) : '';
        const tab = new URLSearchParams(query).get('tab');
        return isGroup(tab) ? tab : 'announcement';
    });

    const current = TABS.find((tab) => tab.key === activeTab) ?? TABS[0];

    return (
        <AdminLayout>
            <Head title="Pengaturan Website" />

            <PageHeader
                title="Pengaturan Website"
                description="Teks dan kontak yang tampil di beranda, footer, dan halaman Tentang Kami."
                action={
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                    >
                        Lihat website <ExternalLink className="h-4 w-4" />
                    </a>
                }
            />

            <div
                role="tablist"
                aria-label="Bagian pengaturan"
                className="flex gap-1 overflow-x-auto border-b border-black/10"
            >
                {TABS.map((tab) => {
                    const selected = tab.key === activeTab;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            onClick={() => setActiveTab(tab.key)}
                            className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-bold whitespace-nowrap transition-colors ${
                                selected
                                    ? 'border-primary text-primary'
                                    : 'text-on-surface-variant hover:text-on-surface border-transparent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <section className="bg-surface-container-lowest rounded-2xl border border-black/5 p-5 shadow-sm md:p-6">
                <div className="mb-5">
                    <h2 className="font-headline text-on-surface text-xl font-extrabold">
                        {current.label}
                    </h2>
                    <p className="text-on-surface-variant mt-1 text-sm">
                        {current.description}
                    </p>
                </div>

                {activeTab === 'announcement' && (
                    <AnnouncementForm values={raw.announcement} />
                )}
                {activeTab === 'hero' && (
                    <HeroForm values={raw.hero} imageUrl={imageUrls.hero} />
                )}
                {activeTab === 'contact' && (
                    <ContactForm values={raw.contact} />
                )}
                {activeTab === 'social' && <SocialForm values={raw.social} />}
                {activeTab === 'footer' && <FooterForm values={raw.footer} />}
                {activeTab === 'about' && (
                    <AboutForm values={raw.about} imageUrl={imageUrls.about} />
                )}
            </section>
        </AdminLayout>
    );
}

function SaveBar({ processing }: { processing: boolean }) {
    return (
        <div className="flex justify-end border-t border-black/5 pt-5">
            <button
                type="submit"
                disabled={processing}
                className={primaryButtonClass}
            >
                {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
        </div>
    );
}

function FormShell({
    onSubmit,
    processing,
    children,
}: {
    onSubmit: (event: FormEvent) => void;
    processing: boolean;
    children: ReactNode;
}) {
    return (
        <form onSubmit={onSubmit} className="space-y-5">
            {children}
            <SaveBar processing={processing} />
        </form>
    );
}

/* --------------------------------------------------------------- Pengumuman */

function AnnouncementForm({
    values,
}: {
    values: RawSiteSettings['announcement'];
}) {
    const { data, setData, put, processing, errors, transform } = useForm({
        enabled: Boolean(values.enabled),
        items: values.items.length > 0 ? [...values.items] : [''],
    });
    const errorBag = errors as ErrorBag;

    const updateItem = (index: number, value: string) =>
        setData(
            'items',
            data.items.map((item, i) => (i === index ? value : item)),
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        transform((form) => ({
            ...form,
            items: form.items.map((item) => item.trim()).filter(Boolean),
        }));
        put(
            route('admin.site-settings.update', 'announcement'),
            saveOptions('pengumuman'),
        );
    };

    const previewItems = data.items.filter((item) => item.trim() !== '');

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <ActiveCheckbox
                checked={data.enabled}
                onChange={(value) => setData('enabled', value)}
                label="Tampilkan bar pengumuman"
            />

            <FormField
                label={`Isi pengumuman (maks. ${MAX_ANNOUNCEMENTS} pesan, 160 karakter)`}
                error={errorBag.items}
            >
                <div className="space-y-2">
                    {data.items.map((item, index) => (
                        <div key={index}>
                            <div className="flex gap-2">
                                <input
                                    value={item}
                                    maxLength={160}
                                    onChange={(event) =>
                                        updateItem(index, event.target.value)
                                    }
                                    placeholder="Contoh: Pesan via WhatsApp, Senin–Sabtu 08.00–17.00 WIB"
                                    className={inputClass}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'items',
                                            data.items.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="shrink-0 rounded-xl p-2.5 text-red-600 transition-colors hover:bg-red-50"
                                    title="Hapus pesan"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                            {errorBag[`items.${index}`] ? (
                                <p className="mt-1 text-xs text-red-600">
                                    {errorBag[`items.${index}`]}
                                </p>
                            ) : null}
                        </div>
                    ))}
                </div>
            </FormField>

            <button
                type="button"
                disabled={data.items.length >= MAX_ANNOUNCEMENTS}
                onClick={() => setData('items', [...data.items, ''])}
                className="text-primary inline-flex items-center gap-1.5 text-sm font-bold disabled:opacity-40"
            >
                <Plus className="h-4 w-4" /> Tambah pesan
            </button>

            <div>
                <p className="text-on-surface-variant mb-1.5 text-xs font-semibold">
                    Pratinjau
                </p>
                <div
                    className={`overflow-hidden rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap ${
                        data.enabled
                            ? 'bg-[#132e27] text-white'
                            : 'bg-surface-container text-on-surface-variant line-through'
                    }`}
                >
                    {previewItems.length > 0
                        ? previewItems.join('   •   ')
                        : 'Belum ada pesan.'}
                </div>
            </div>
        </FormShell>
    );
}

/* --------------------------------------------------------------------- Hero */

function HeroForm({
    values,
    imageUrl,
}: {
    values: RawSiteSettings['hero'];
    imageUrl: string | null;
}) {
    const initialStats = [0, 1, 2].map((i) => ({
        value: values.stats[i]?.value ?? '',
        label: values.stats[i]?.label ?? '',
    }));

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        eyebrow: values.eyebrow ?? '',
        title: values.title ?? '',
        accent: values.accent ?? '',
        subtitle: values.subtitle ?? '',
        stats: initialStats,
        image_file: null as File | null,
        remove_image: false,
    });
    const errorBag = errors as ErrorBag;

    const updateStat = (index: number, key: 'value' | 'label', value: string) =>
        setData(
            'stats',
            data.stats.map((stat, i) =>
                i === index ? { ...stat, [key]: value } : stat,
            ),
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post(
            route('admin.site-settings.update', 'hero'),
            saveOptions('hero', () => {
                setData((form) => ({
                    ...form,
                    image_file: null,
                    remove_image: false,
                }));
            }),
        );
    };

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <FormField label="Teks kecil di atas judul" error={errors.eyebrow}>
                <input
                    value={data.eyebrow}
                    maxLength={120}
                    onChange={(event) => setData('eyebrow', event.target.value)}
                    className={inputClass}
                />
            </FormField>

            <FormField label="Judul" required error={errors.title}>
                <input
                    value={data.title}
                    maxLength={160}
                    required
                    onChange={(event) => setData('title', event.target.value)}
                    className={inputClass}
                />
            </FormField>

            <FormField
                label="Teks sorotan"
                hint="Ditampilkan di baris kedua judul dengan warna aksen, mis. “toko & reseller”."
                error={errors.accent}
            >
                <input
                    value={data.accent}
                    maxLength={60}
                    onChange={(event) => setData('accent', event.target.value)}
                    className={inputClass}
                />
            </FormField>

            <FormField label="Subjudul" error={errors.subtitle}>
                <textarea
                    value={data.subtitle}
                    maxLength={400}
                    rows={3}
                    onChange={(event) =>
                        setData('subtitle', event.target.value)
                    }
                    className={inputClass}
                />
            </FormField>

            <FormField
                label="Foto hero"
                error={errors.image_file}
                hint="JPG/PNG/WebP maks. 5 MB, otomatis dikonversi ke WebP."
            >
                <ImagePicker
                    file={data.image_file}
                    onFileChange={(file) => setData('image_file', file)}
                    currentUrl={imageUrl}
                    removeChecked={data.remove_image}
                    onRemoveChange={(value) => setData('remove_image', value)}
                />
            </FormField>

            <div>
                <h3 className="text-on-surface text-sm font-bold">
                    Statistik pencapaian
                </h3>
                <p className="text-on-surface-variant mt-1 text-xs">
                    Isi dengan angka nyata. Statistik yang angkanya kosong tidak
                    ditampilkan.
                </p>
                {errorBag.stats ? (
                    <p className="mt-1 text-xs text-red-600">
                        {errorBag.stats}
                    </p>
                ) : null}
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                    {data.stats.map((stat, index) => (
                        <div
                            key={index}
                            className="space-y-3 rounded-xl border border-black/5 p-3"
                        >
                            <FormField
                                label="Angka"
                                error={errorBag[`stats.${index}.value`]}
                            >
                                <input
                                    value={stat.value}
                                    maxLength={20}
                                    placeholder="Contoh: 1.200+"
                                    onChange={(event) =>
                                        updateStat(
                                            index,
                                            'value',
                                            event.target.value,
                                        )
                                    }
                                    className={`${inputClass} font-bold`}
                                />
                            </FormField>
                            <FormField
                                label="Label"
                                error={errorBag[`stats.${index}.label`]}
                            >
                                <input
                                    value={stat.label}
                                    maxLength={60}
                                    onChange={(event) =>
                                        updateStat(
                                            index,
                                            'label',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                />
                            </FormField>
                        </div>
                    ))}
                </div>
            </div>
        </FormShell>
    );
}

/* ------------------------------------------------------------------ Kontak */

const emptyBranch = { name: '', address: '', maps_url: '' };

function ContactForm({ values }: { values: RawSiteSettings['contact'] }) {
    const { data, setData, put, processing, errors, transform } = useForm({
        whatsapp_number: values.whatsapp_number ?? '',
        phone_display: values.phone_display ?? '',
        hours: values.hours ?? '',
        branches: values.branches.map((branch) => ({
            name: branch.name ?? '',
            address: branch.address ?? '',
            maps_url: branch.maps_url ?? '',
        })),
    });
    const errorBag = errors as ErrorBag;

    const updateBranch = (
        index: number,
        key: 'name' | 'address' | 'maps_url',
        value: string,
    ) =>
        setData(
            'branches',
            data.branches.map((branch, i) =>
                i === index ? { ...branch, [key]: value } : branch,
            ),
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        transform((form) => ({
            ...form,
            whatsapp_number: form.whatsapp_number.replace(/\D/g, ''),
            branches: form.branches.filter(
                (branch) =>
                    branch.name.trim() !== '' ||
                    branch.address.trim() !== '' ||
                    branch.maps_url.trim() !== '',
            ),
        }));
        put(
            route('admin.site-settings.update', 'contact'),
            saveOptions('kontak'),
        );
    };

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <FormField
                    label="Nomor WhatsApp"
                    required
                    error={errors.whatsapp_number}
                    hint="Diawali 62 tanpa spasi atau tanda +, mis. 6285133842871."
                >
                    <input
                        value={data.whatsapp_number}
                        inputMode="numeric"
                        required
                        onChange={(event) =>
                            setData('whatsapp_number', event.target.value)
                        }
                        className={`${inputClass} tabular-nums`}
                    />
                </FormField>
                <FormField
                    label="Telepon (tampilan)"
                    error={errors.phone_display}
                    hint="Format yang dibaca pengunjung, mis. 0851-3384-2871."
                >
                    <input
                        value={data.phone_display}
                        maxLength={30}
                        onChange={(event) =>
                            setData('phone_display', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>
                <FormField label="Jam operasional" error={errors.hours}>
                    <input
                        value={data.hours}
                        maxLength={120}
                        onChange={(event) =>
                            setData('hours', event.target.value)
                        }
                        className={inputClass}
                    />
                </FormField>
            </div>

            <div>
                <h3 className="text-on-surface text-sm font-bold">
                    Cabang toko (maks. {MAX_BRANCHES})
                </h3>
                {errorBag.branches ? (
                    <p className="mt-1 text-xs text-red-600">
                        {errorBag.branches}
                    </p>
                ) : null}
                <div className="mt-3 space-y-3">
                    {data.branches.map((branch, index) => (
                        <div
                            key={index}
                            className="space-y-3 rounded-xl border border-black/5 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-on-surface-variant text-xs font-bold tracking-wider uppercase">
                                    Cabang {index + 1}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData(
                                            'branches',
                                            data.branches.filter(
                                                (_, i) => i !== index,
                                            ),
                                        )
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                                >
                                    <Trash2 className="h-3.5 w-3.5" /> Hapus
                                </button>
                            </div>
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <FormField
                                    label="Nama"
                                    required
                                    error={errorBag[`branches.${index}.name`]}
                                >
                                    <input
                                        value={branch.name}
                                        maxLength={80}
                                        onChange={(event) =>
                                            updateBranch(
                                                index,
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </FormField>
                                <FormField
                                    label="Link Google Maps"
                                    error={
                                        errorBag[`branches.${index}.maps_url`]
                                    }
                                >
                                    <input
                                        type="url"
                                        value={branch.maps_url}
                                        placeholder="https://maps.app.goo.gl/..."
                                        onChange={(event) =>
                                            updateBranch(
                                                index,
                                                'maps_url',
                                                event.target.value,
                                            )
                                        }
                                        className={inputClass}
                                    />
                                </FormField>
                            </div>
                            <FormField
                                label="Alamat"
                                required
                                error={errorBag[`branches.${index}.address`]}
                            >
                                <textarea
                                    value={branch.address}
                                    maxLength={255}
                                    rows={2}
                                    onChange={(event) =>
                                        updateBranch(
                                            index,
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                />
                            </FormField>
                        </div>
                    ))}
                </div>
                <button
                    type="button"
                    disabled={data.branches.length >= MAX_BRANCHES}
                    onClick={() =>
                        setData('branches', [
                            ...data.branches,
                            { ...emptyBranch },
                        ])
                    }
                    className="text-primary mt-3 inline-flex items-center gap-1.5 text-sm font-bold disabled:opacity-40"
                >
                    <Plus className="h-4 w-4" /> Tambah cabang
                </button>
            </div>
        </FormShell>
    );
}

/* ------------------------------------------------------------ Media sosial */

const SOCIAL_FIELDS: {
    key: 'instagram' | 'facebook' | 'tiktok';
    label: string;
    placeholder: string;
}[] = [
    {
        key: 'instagram',
        label: 'Instagram',
        placeholder: 'https://instagram.com/akun',
    },
    {
        key: 'facebook',
        label: 'Facebook',
        placeholder: 'https://facebook.com/halaman',
    },
    { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@akun' },
];

function SocialForm({ values }: { values: RawSiteSettings['social'] }) {
    const { data, setData, put, processing, errors } = useForm({
        instagram: values.instagram ?? '',
        facebook: values.facebook ?? '',
        tiktok: values.tiktok ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(
            route('admin.site-settings.update', 'social'),
            saveOptions('media sosial'),
        );
    };

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {SOCIAL_FIELDS.map((field) => (
                    <FormField
                        key={field.key}
                        label={`URL ${field.label}`}
                        error={errors[field.key]}
                    >
                        <input
                            type="url"
                            value={data[field.key]}
                            maxLength={255}
                            placeholder={field.placeholder}
                            onChange={(event) =>
                                setData(field.key, event.target.value)
                            }
                            className={inputClass}
                        />
                    </FormField>
                ))}
            </div>
        </FormShell>
    );
}

/* ------------------------------------------------------------------ Footer */

function FooterForm({ values }: { values: RawSiteSettings['footer'] }) {
    const { data, setData, put, processing, errors } = useForm({
        description: values.description ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        put(
            route('admin.site-settings.update', 'footer'),
            saveOptions('footer'),
        );
    };

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <FormField label="Deskripsi perusahaan" error={errors.description}>
                <textarea
                    value={data.description}
                    maxLength={500}
                    rows={4}
                    onChange={(event) =>
                        setData('description', event.target.value)
                    }
                    className={inputClass}
                />
            </FormField>
        </FormShell>
    );
}

/* ------------------------------------------------------------ Tentang kami */

function AboutForm({
    values,
    imageUrl,
}: {
    values: RawSiteSettings['about'];
    imageUrl: string | null;
}) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        title: values.title ?? '',
        body: values.body ?? '',
        image_file: null as File | null,
        remove_image: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        post(
            route('admin.site-settings.update', 'about'),
            saveOptions('Tentang Kami', () => {
                setData((form) => ({
                    ...form,
                    image_file: null,
                    remove_image: false,
                }));
            }),
        );
    };

    return (
        <FormShell onSubmit={submit} processing={processing}>
            <FormField label="Judul" required error={errors.title}>
                <input
                    value={data.title}
                    maxLength={120}
                    required
                    onChange={(event) => setData('title', event.target.value)}
                    className={inputClass}
                />
            </FormField>

            <FormField
                label="Isi profil"
                error={errors.body}
                hint="Pisahkan paragraf dengan baris kosong."
            >
                <textarea
                    value={data.body}
                    maxLength={5000}
                    rows={10}
                    onChange={(event) => setData('body', event.target.value)}
                    className={inputClass}
                />
            </FormField>

            <FormField
                label="Foto"
                error={errors.image_file}
                hint="JPG/PNG/WebP maks. 5 MB, otomatis dikonversi ke WebP."
            >
                <ImagePicker
                    file={data.image_file}
                    onFileChange={(file) => setData('image_file', file)}
                    currentUrl={imageUrl}
                    removeChecked={data.remove_image}
                    onRemoveChange={(value) => setData('remove_image', value)}
                    previewClassName="aspect-square w-32"
                />
            </FormField>
        </FormShell>
    );
}
