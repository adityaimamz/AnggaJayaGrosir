import InvoiceTemplate from '@/Components/InvoiceTemplate';
import Breadcrumb from '@/Components/store/Breadcrumb';
import Stepper from '@/Components/store/Stepper';
import ConfirmDialog from '@/Components/ui/confirm-dialog';
import { useCartItems } from '@/hooks/useStoredList';
import PublicLayout from '@/Layouts/PublicLayout';
import { formatRupiah } from '@/lib/format';
import { writeCart } from '@/lib/storage';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { CartItem } from '@/types/domain';
import { notifyError, notifySuccess } from '@/utils/notify';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { toPng } from 'html-to-image';
import {
    ArrowRight,
    Check,
    ChevronLeft,
    Download,
    MessageCircle,
    Pencil,
    Trash2,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type ReactNode,
} from 'react';

type Step = 1 | 2 | 3;

interface ShippingForm {
    name: string;
    address: string;
    expedition: string;
}

interface OrderResponse {
    data: { id: number; orderCode: string; totalAmount: number };
}

const fieldClass =
    'border-line-strong text-ink h-[52px] w-full rounded-xl border bg-white px-3.5 text-base font-medium focus:border-ink focus:ring-0';

const keyOf = (item: CartItem) => `${item.id}::${item.variantLabel}`;
const minOf = (item: CartItem) => Math.max(1, Number(item.minQuantity ?? 1));

/** Pesan WA: isi sama dengan alur lama, ditambah total dari server. */
function buildMessage(code: string, form: ShippingForm, total: number): string {
    return [
        'Halo Admin Angga Jaya, saya mau pesan.',
        `Kode Pesanan: ${code}`,
        `Nama: ${form.name.trim()}`,
        `Alamat: ${form.address.trim()}`,
        `Ekspedisi: ${form.expedition.trim()}`,
        `Total: ${formatRupiah(total)}`,
        '',
        'Tunggu saya lampirkan notanya terlebih dahulu.',
        '',
        '[PERHATIAN]',
        '- Website tidak menunjukan ketersediaan stok di toko kami',
        '- Apabila stok produk kosong maka tidak akan masuk ke dalam nota',
        '- Admin akan konfirmasi jika barang yang anda inginkan sedang kosong',
    ].join('\n');
}

function StepShell({
    number,
    step,
    title,
    summary,
    onEdit,
    children,
    first = false,
}: Readonly<{
    number: Step;
    step: Step;
    title: string;
    summary?: ReactNode;
    onEdit?: () => void;
    children?: ReactNode;
    first?: boolean;
}>) {
    const done = step > number;
    const current = step === number;

    return (
        <li
            id={`langkah-${number}`}
            className={cn(
                'grid scroll-mt-24 grid-cols-[44px_minmax(0,1fr)] gap-4 border-t py-7 md:grid-cols-[72px_minmax(0,1fr)] md:gap-6 md:py-8',
                first ? 'border-ink' : 'border-line',
            )}
            aria-current={current ? 'step' : undefined}
        >
            <span
                className={cn(
                    'font-headline flex size-11 items-center justify-center rounded-full text-lg font-extrabold md:size-[52px] md:text-xl',
                    current && 'bg-brand text-white',
                    done && 'bg-ink text-white',
                    !current &&
                        !done &&
                        'border-line-strong border text-slate-400',
                )}
            >
                {done ? (
                    <Check className="size-5" aria-label="Selesai" />
                ) : (
                    number
                )}
            </span>
            <div className="min-w-0">
                <div className="flex min-h-11 items-center justify-between gap-4 md:min-h-[52px]">
                    <h2
                        className={cn(
                            'heading-tight text-2xl md:text-[28px]',
                            number > step && 'text-slate-400',
                        )}
                    >
                        {title}
                    </h2>
                    {done && onEdit && (
                        <button
                            type="button"
                            onClick={onEdit}
                            className={cn(
                                btn.outline,
                                'h-11 px-4 text-[15px] font-semibold',
                            )}
                        >
                            <Pencil className="size-4" aria-hidden="true" />
                            Ubah
                        </button>
                    )}
                </div>
                {done && summary && (
                    <p className="text-ink-soft mt-1.5 text-base tabular-nums">
                        {summary}
                    </p>
                )}
                {current && children}
            </div>
        </li>
    );
}

export default function Cart() {
    const items = useCartItems();
    const whatsapp = useWhatsapp();
    const [step, setStep] = useState<Step>(1);
    const [form, setForm] = useState<ShippingForm>({
        name: '',
        address: '',
        expedition: '',
    });
    const [formError, setFormError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [order, setOrder] = useState<OrderResponse['data'] | null>(null);
    const [downloaded, setDownloaded] = useState(false);
    const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);
    const invoiceRef = useRef<HTMLDivElement>(null);

    const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    );
    const packs = items.reduce((sum, item) => sum + item.quantity, 0);

    // Keranjang berubah setelah invoice dibuat: invoice lama tidak berlaku.
    useEffect(() => {
        if (items.length === 0 && step !== 1) {
            setStep(1);
        }
    }, [items.length, step]);

    const updateQty = (item: CartItem, next: number) => {
        writeCart(
            items.map((entry) =>
                keyOf(entry) === keyOf(item)
                    ? { ...entry, quantity: Math.max(minOf(entry), next) }
                    : entry,
            ),
        );
        setOrder(null);
        setDownloaded(false);
    };

    const removeItem = () => {
        if (!removeTarget) return;
        writeCart(
            items.filter((entry) => keyOf(entry) !== keyOf(removeTarget)),
        );
        setRemoveTarget(null);
        setOrder(null);
        setDownloaded(false);
    };

    const goTo = (next: Step) => {
        if (next < 3) {
            setOrder(null);
            setDownloaded(false);
        }
        setStep(next);
        globalThis.requestAnimationFrame(() =>
            document
                .getElementById(`langkah-${next}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        );
    };

    const submitShipping = async (event: FormEvent) => {
        event.preventDefault();

        if (
            !form.name.trim() ||
            !form.address.trim() ||
            !form.expedition.trim()
        ) {
            setFormError('Nama, alamat, dan ekspedisi wajib diisi.');
            return;
        }

        setSubmitting(true);
        setFormError(null);

        try {
            const response = await axios.post<OrderResponse>(
                '/checkout/wa-orders',
                {
                    name: form.name.trim(),
                    address: form.address.trim(),
                    expedition: form.expedition.trim(),
                    items: items.map((item) => ({
                        id: item.id,
                        name: item.name,
                        size: item.variantLabel,
                        pack: item.pack,
                        price: item.price,
                        quantity: item.quantity,
                    })),
                },
            );
            setOrder(response.data.data);
            setDownloaded(false);
            goTo(3);
        } catch (error) {
            const message = axios.isAxiosError<{ message?: string }>(error)
                ? error.response?.data?.message
                : undefined;
            setFormError(
                message ?? 'Pesanan gagal disimpan. Coba lagi beberapa saat.',
            );
        } finally {
            setSubmitting(false);
        }
    };

    const downloadInvoice = async () => {
        if (!invoiceRef.current || !order) return;
        setExporting(true);

        try {
            await new Promise((resolve) => setTimeout(resolve, 150));
            const dataUrl = await toPng(invoiceRef.current, {
                cacheBust: true,
                backgroundColor: '#ffffff',
            });
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `invoice-${order.orderCode.toLowerCase()}-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setDownloaded(true);
            notifySuccess('Invoice terunduh. Lampirkan di chat WhatsApp.');
        } catch (error) {
            console.error('Gagal mengekspor invoice:', error);
            notifyError('Gagal mengunduh invoice. Silakan coba lagi.');
        } finally {
            setExporting(false);
        }
    };

    const openWhatsapp = () => {
        if (!order) return;
        const url = whatsapp.link(
            buildMessage(order.orderCode, form, order.totalAmount),
        );
        writeCart([]);
        globalThis.setTimeout(() => {
            window.location.href = url;
        }, 150);
    };

    const invoiceTotal = order?.totalAmount ?? total;

    // Tombol utama per langkah (bar bawah di mobile, inline di desktop).
    const primary =
        step === 1 ? (
            <button
                type="button"
                onClick={() => goTo(2)}
                className={cn(btn.ink, 'h-14 px-6 text-base')}
            >
                Lanjut isi data pengiriman
                <ArrowRight className="size-[18px]" aria-hidden="true" />
            </button>
        ) : step === 2 ? (
            <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className={cn(btn.ink, 'h-14 px-6 text-base')}
            >
                {submitting ? 'Menyimpan pesanan…' : 'Buat invoice'}
                <ArrowRight className="size-[18px]" aria-hidden="true" />
            </button>
        ) : downloaded ? (
            <button
                type="button"
                onClick={openWhatsapp}
                className={cn(btn.wa, 'h-14 px-6 text-[17px]')}
            >
                <MessageCircle className="size-5" aria-hidden="true" />
                Buka WhatsApp admin
            </button>
        ) : (
            <button
                type="button"
                onClick={downloadInvoice}
                disabled={exporting}
                className={cn(btn.ink, 'h-14 px-6 text-base')}
            >
                <Download className="size-[18px]" aria-hidden="true" />
                {exporting ? 'Menyiapkan invoice…' : 'Unduh invoice (PNG)'}
            </button>
        );

    return (
        <PublicLayout mobileBarSpace={items.length > 0}>
            <Head title="Keranjang" />
            <div className="mx-auto max-w-[1000px] px-5 pt-8 pb-16 md:px-6 md:pt-14 md:pb-28">
                <Breadcrumb
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Keranjang' },
                    ]}
                />
                <h1 className="heading-tight mt-3 text-[40px] md:text-6xl">
                    Pesanan Anda
                </h1>
                <p className="text-ink-soft mt-3.5 text-[17px] leading-relaxed md:text-lg">
                    Tiga langkah di satu halaman: periksa, isi data, lalu kirim
                    invoice ke WhatsApp admin.
                </p>

                {items.length === 0 ? (
                    <div className="border-ink border-line mt-10 grid items-center gap-6 border-t border-b py-12 md:grid-cols-[minmax(0,1fr)_auto] md:gap-7 md:py-14">
                        <div>
                            <h2 className="heading-tight text-[26px] md:text-[30px]">
                                Keranjang masih kosong
                            </h2>
                            <p className="text-ink-soft mt-2.5 text-[17px] leading-relaxed">
                                Pilih ukuran dan jumlah di halaman produk, lalu
                                kembali ke sini.
                            </p>
                        </div>
                        <Link
                            href="/products"
                            className={cn(btn.brand, 'h-[54px] px-6')}
                        >
                            Lihat katalog
                        </Link>
                    </div>
                ) : (
                    <ol className="border-line mt-10 border-b">
                        <StepShell
                            number={1}
                            step={step}
                            first
                            title="Periksa pesanan"
                            onEdit={() => goTo(1)}
                            summary={
                                <>
                                    {items.length} artikel · {packs} kemasan ·{' '}
                                    <strong className="text-ink">
                                        {formatRupiah(total)}
                                    </strong>
                                </>
                            }
                        >
                            <ul className="mt-5">
                                {items.map((item) => (
                                    <li
                                        key={keyOf(item)}
                                        className="border-line grid grid-cols-[64px_minmax(0,1fr)_auto] gap-x-3.5 gap-y-3 border-b py-4 md:grid-cols-[64px_minmax(0,1fr)_150px_auto_120px_44px] md:items-center md:gap-x-4"
                                    >
                                        <img
                                            src={item.image ?? ''}
                                            alt=""
                                            className="bg-tile row-span-2 size-16 rounded-[10px] object-cover md:row-span-1"
                                        />
                                        <div className="min-w-0">
                                            {item.slug ? (
                                                <Link
                                                    href={`/product/${item.slug}`}
                                                    className="hover:text-brand-hover font-bold"
                                                >
                                                    {item.name}
                                                </Link>
                                            ) : (
                                                <span className="font-bold">
                                                    {item.name}
                                                </span>
                                            )}
                                            <div className="text-muted mt-1 text-sm">
                                                {item.variantLabel !==
                                                    'Default' && (
                                                    <>
                                                        Ukuran{' '}
                                                        {item.variantLabel}
                                                    </>
                                                )}
                                                {item.variantLabel !==
                                                    'Default' &&
                                                    item.categoryName &&
                                                    ' · '}
                                                {item.categoryName}
                                            </div>
                                            <div className="mt-1 text-sm whitespace-nowrap tabular-nums md:hidden">
                                                <strong>
                                                    {formatRupiah(item.price)}
                                                </strong>{' '}
                                                <span className="text-muted">
                                                    / {item.pack}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="hidden whitespace-nowrap tabular-nums md:block">
                                            <strong>
                                                {formatRupiah(item.price)}
                                            </strong>{' '}
                                            <span className="text-muted text-sm">
                                                / {item.pack}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setRemoveTarget(item)
                                            }
                                            aria-label={`Hapus ${item.name} dari keranjang`}
                                            className="text-muted hover:text-brand-ink flex size-11 items-center justify-center justify-self-end md:order-last"
                                        >
                                            <Trash2
                                                className="size-[18px]"
                                                aria-hidden="true"
                                            />
                                        </button>
                                        <Stepper
                                            value={item.quantity}
                                            label={`${item.name} ${item.variantLabel}`}
                                            canDecrease={
                                                item.quantity > minOf(item)
                                            }
                                            onDecrease={() =>
                                                updateQty(
                                                    item,
                                                    item.quantity - 1,
                                                )
                                            }
                                            onIncrease={() =>
                                                updateQty(
                                                    item,
                                                    item.quantity + 1,
                                                )
                                            }
                                            className="col-start-2 justify-self-start md:col-start-auto"
                                        />
                                        <span className="self-center text-right font-extrabold whitespace-nowrap tabular-nums">
                                            {formatRupiah(
                                                item.price * item.quantity,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-2 tabular-nums">
                                <span className="text-ink-soft">Subtotal</span>
                                <span className="text-right font-bold">
                                    {formatRupiah(total)}
                                </span>
                                <span className="text-ink-soft">Ongkir</span>
                                <span className="text-ink-soft text-right">
                                    Dihitung admin
                                </span>
                            </div>
                            <div className="border-ink mt-3 flex items-baseline justify-between border-t pt-3 tabular-nums">
                                <strong className="text-lg">Total</strong>
                                <strong className="heading-tight text-[30px] md:text-[34px]">
                                    {formatRupiah(total)}
                                </strong>
                            </div>
                            <div className="mt-7 flex items-center justify-between gap-4">
                                <Link
                                    href="/products"
                                    className="hover:text-brand-hover inline-flex h-11 items-center gap-2 font-semibold"
                                >
                                    <ChevronLeft
                                        className="size-[18px]"
                                        aria-hidden="true"
                                    />
                                    Tambah artikel lain
                                </Link>
                                <div className="max-lg:hidden">{primary}</div>
                            </div>
                        </StepShell>

                        <StepShell
                            number={2}
                            step={step}
                            title="Data pengiriman"
                            onEdit={() => goTo(2)}
                            summary={[form.name, form.address, form.expedition]
                                .map((value) => value.trim())
                                .join(' · ')}
                        >
                            <form
                                id="checkout-form"
                                onSubmit={submitShipping}
                                className="mt-5 grid gap-[18px] md:grid-cols-2"
                                noValidate
                            >
                                <label
                                    className="flex flex-col gap-2 text-[15px] font-semibold"
                                    htmlFor="ck-nama"
                                >
                                    Nama penerima atau toko
                                    <input
                                        id="ck-nama"
                                        value={form.name}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                name: event.target.value,
                                            })
                                        }
                                        placeholder="mis. Toko Berkah"
                                        autoComplete="name"
                                        required
                                        className={fieldClass}
                                    />
                                </label>
                                <label
                                    className="flex flex-col gap-2 text-[15px] font-semibold"
                                    htmlFor="ck-eksp"
                                >
                                    Ekspedisi atau kargo
                                    <input
                                        id="ck-eksp"
                                        value={form.expedition}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                expedition: event.target.value,
                                            })
                                        }
                                        placeholder="mis. Indah Cargo, Lion Parcel"
                                        required
                                        className={fieldClass}
                                    />
                                </label>
                                <label
                                    className="flex flex-col gap-2 text-[15px] font-semibold md:col-span-2"
                                    htmlFor="ck-alamat"
                                >
                                    Alamat lengkap
                                    <textarea
                                        id="ck-alamat"
                                        value={form.address}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                address: event.target.value,
                                            })
                                        }
                                        placeholder="Jalan, nomor, kecamatan, kota"
                                        autoComplete="street-address"
                                        rows={3}
                                        required
                                        className={cn(
                                            fieldClass,
                                            'h-[104px] resize-none py-3',
                                        )}
                                    />
                                </label>
                                {formError && (
                                    <p
                                        role="alert"
                                        className="text-brand-ink text-[15px] font-semibold md:col-span-2"
                                    >
                                        {formError}
                                    </p>
                                )}
                                <div className="flex justify-end max-lg:hidden md:col-span-2">
                                    {primary}
                                </div>
                            </form>
                        </StepShell>

                        <StepShell
                            number={3}
                            step={step}
                            title="Invoice & WhatsApp"
                        >
                            {order && (
                                <div className="mt-5 grid items-start gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                                    <div className="border-line rounded-[14px] border p-5 md:p-6">
                                        <div className="border-ink flex items-start justify-between gap-4 border-b pb-3.5">
                                            <img
                                                src="/logo%20AJ.png"
                                                alt="Angga Jaya"
                                                className="h-[34px] w-auto"
                                            />
                                            <div className="text-right">
                                                <div className="heading-tight text-xl tabular-nums">
                                                    Invoice {order.orderCode}
                                                </div>
                                                <div className="text-muted mt-1 text-[13px]">
                                                    {new Date().toLocaleDateString(
                                                        'id-ID',
                                                        {
                                                            day: 'numeric',
                                                            month: 'long',
                                                            year: 'numeric',
                                                        },
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <dl className="mt-3.5 grid grid-cols-[84px_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
                                            <dt className="text-muted">
                                                Kepada
                                            </dt>
                                            <dd className="font-semibold">
                                                {form.name}
                                            </dd>
                                            <dt className="text-muted">
                                                Alamat
                                            </dt>
                                            <dd>{form.address}</dd>
                                            <dt className="text-muted">
                                                Ekspedisi
                                            </dt>
                                            <dd>{form.expedition}</dd>
                                        </dl>
                                        <table className="mt-3.5 w-full border-collapse text-sm tabular-nums">
                                            <tbody>
                                                {items.map((item) => (
                                                    <tr key={keyOf(item)}>
                                                        <td className="border-line border-t py-2">
                                                            <strong>
                                                                {item.name}
                                                            </strong>
                                                            {item.variantLabel !==
                                                                'Default' && (
                                                                <>
                                                                    {' '}
                                                                    ·{' '}
                                                                    {
                                                                        item.variantLabel
                                                                    }
                                                                </>
                                                            )}
                                                            <div className="text-muted">
                                                                {item.quantity}{' '}
                                                                × {item.pack}
                                                            </div>
                                                        </td>
                                                        <td className="border-line border-t py-2 text-right font-semibold">
                                                            {formatRupiah(
                                                                item.price *
                                                                    item.quantity,
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <div className="border-ink mt-3 flex items-baseline justify-between border-t pt-3">
                                            <span className="font-bold">
                                                Total
                                            </span>
                                            <strong className="heading-tight text-2xl tabular-nums">
                                                {formatRupiah(invoiceTotal)}
                                            </strong>
                                        </div>
                                        <p className="text-muted mt-2.5 text-[12.5px]">
                                            Harga dihitung ulang oleh sistem.
                                            Stok dan harga akhir dikonfirmasi
                                            admin.
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-3.5">
                                        <p className="text-ink-soft text-base leading-relaxed">
                                            {downloaded
                                                ? 'Invoice sudah terunduh. Buka WhatsApp, lalu lampirkan gambar invoice sebelum mengirim pesan.'
                                                : 'Unduh invoice dulu, lalu buka WhatsApp. Pesan di bawah sudah terisi; lampirkan invoice sebelum mengirim.'}
                                        </p>
                                        <div className="bg-paper rounded-[14px] px-5 py-4 text-[14.5px] leading-relaxed whitespace-pre-line tabular-nums">
                                            {
                                                buildMessage(
                                                    order.orderCode,
                                                    form,
                                                    invoiceTotal,
                                                ).split('\n\n')[0]
                                            }
                                        </div>
                                        <button
                                            type="button"
                                            onClick={downloadInvoice}
                                            disabled={exporting}
                                            className={cn(
                                                downloaded
                                                    ? btn.outline
                                                    : btn.ink,
                                                'h-[54px] text-base max-lg:hidden',
                                            )}
                                        >
                                            {downloaded ? (
                                                <Check
                                                    className="size-[18px]"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <Download
                                                    className="size-[18px]"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {exporting
                                                ? 'Menyiapkan invoice…'
                                                : downloaded
                                                  ? 'Unduh lagi'
                                                  : 'Unduh invoice (PNG)'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={openWhatsapp}
                                            disabled={!downloaded}
                                            className={cn(
                                                btn.wa,
                                                'h-14 text-[17px] max-lg:hidden',
                                            )}
                                        >
                                            <MessageCircle
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                            Buka WhatsApp admin
                                        </button>
                                        {downloaded && (
                                            <button
                                                type="button"
                                                onClick={downloadInvoice}
                                                className="text-muted h-11 text-sm underline lg:hidden"
                                            >
                                                Unduh invoice lagi
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </StepShell>
                    </ol>
                )}
            </div>

            {/* Bar bawah mobile: total + tombol langkah saat ini. */}
            {items.length > 0 && (
                <div className="border-line fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
                    <div className="min-w-0 flex-none tabular-nums">
                        <span className="text-muted block text-xs">Total</span>
                        <strong className="text-lg">
                            {formatRupiah(invoiceTotal)}
                        </strong>
                    </div>
                    <div className="flex flex-1 justify-end [&>button]:w-full [&>button]:px-3 [&>button]:text-[15px]">
                        {primary}
                    </div>
                </div>
            )}

            {/* Template nota yang diekspor ke PNG (di luar layar). */}
            {order && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed top-0 -left-[10000px]"
                >
                    <InvoiceTemplate
                        ref={invoiceRef}
                        noTransaksi={order.orderCode}
                        namaPelanggan={form.name || '-'}
                        alamat={form.address || '-'}
                        ekspedisi={form.expedition || '-'}
                        tanggal={new Date().toLocaleString('id-ID')}
                        items={items.map((item, index) => ({
                            no: index + 1,
                            namaItem: `${item.name} (${item.variantLabel})`,
                            jumlah: item.quantity,
                            satuan: item.pack,
                            total: item.price * item.quantity,
                        }))}
                    />
                </div>
            )}

            <ConfirmDialog
                open={removeTarget !== null}
                title="Hapus dari keranjang?"
                description={
                    removeTarget
                        ? `${removeTarget.name}${removeTarget.variantLabel !== 'Default' ? ` ukuran ${removeTarget.variantLabel}` : ''} akan dihapus dari keranjang.`
                        : undefined
                }
                confirmLabel="Hapus"
                cancelLabel="Batal"
                danger
                onCancel={() => setRemoveTarget(null)}
                onConfirm={removeItem}
            />
        </PublicLayout>
    );
}
