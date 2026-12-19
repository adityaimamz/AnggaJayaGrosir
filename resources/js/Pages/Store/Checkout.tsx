import Icon from '@/Components/Storefront/Icon';
import {
    cartTotal,
    EmptyState,
    lineTotal,
    sizeOf,
} from '@/Components/Storefront/PanelDialog';
import { usePanels } from '@/Components/Storefront/panels';
import { ImagePhoto } from '@/Components/Storefront/Photo';
import { useCartItems } from '@/hooks/useStoredList';
import { storeLayout } from '@/Layouts/StoreLayout';
import { formatRupiah } from '@/lib/format';
import { formatQtyUnit, unitOf } from '@/lib/shop';
import { writeCart } from '@/lib/storage';
import { useWhatsapp } from '@/lib/whatsapp';
import type { CartItem } from '@/types/domain';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    Fragment,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEvent,
} from 'react';

interface Shipping {
    recipient: string;
    address: string;
    courier: string;
}

interface CreatedOrder {
    id: number;
    orderCode: string;
    totalAmount: number;
}

/** Pesanan yang sudah dibuat untuk isi keranjang + data pengiriman tertentu. */
interface SavedOrder {
    signature: string;
    order: CreatedOrder;
}

const SHIPPING_KEY = 'checkout_shipping';
const ORDER_KEY = 'checkout_order';
const REQUIRED = 'Lengkapi bagian ini terlebih dahulu.';

const LABELS: Record<keyof Shipping, string> = {
    recipient: 'Nama penerima',
    address: 'Alamat lengkap',
    courier: 'Ekspedisi atau kargo',
};

function readSession<T>(key: string): T | null {
    try {
        const raw = sessionStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
    } catch {
        return null;
    }
}

function writeSession(key: string, value: unknown) {
    try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Penyimpanan sesi tidak tersedia: formulir tetap bekerja.
    }
}

/** Sidik isi keranjang + data pengiriman, untuk memakai ulang pesanan yang sama. */
function signatureOf(items: CartItem[], shipping: Shipping) {
    return JSON.stringify([
        items.map((item) => [
            item.id,
            item.variantLabel,
            item.quantity,
            item.price,
        ]),
        shipping.recipient.trim(),
        shipping.address.trim(),
        shipping.courier.trim(),
    ]);
}

/** "1 (½ lusin)" bila satuan sama, selain itu "3 item". */
function countLabel(items: CartItem[]) {
    const units = new Set(items.map((item) => unitOf(item.pack)));
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    return units.size === 1
        ? formatQtyUnit(count, [...units][0])
        : `${count} item`;
}

/** Nota PNG, digambar seperti contoh nota di desain (lebar 880 px). */
async function downloadInvoice(
    items: CartItem[],
    shipping: Shipping,
    order: CreatedOrder,
) {
    await document.fonts.ready;
    await Promise.all(
        ['800 32px Jakarta', '700 22px Jakarta', '500 24px Jakarta'].map(
            (font) => document.fonts.load(font).catch(() => []),
        ),
    );

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lines: { label?: string; value?: string }[] = [];
    ctx.font = '500 24px Jakarta, sans-serif';

    for (const field of Object.keys(LABELS) as (keyof Shipping)[]) {
        lines.push({ label: LABELS[field] });
        for (const paragraph of shipping[field].trim().split(/\r?\n/)) {
            let line = '';
            for (const word of paragraph.trim().split(/\s+/)) {
                const next = line ? line + ' ' + word : word;
                if (ctx.measureText(next).width <= 780) {
                    line = next;
                    continue;
                }
                if (line) lines.push({ value: line });
                line = '';
                for (const char of word) {
                    if (ctx.measureText(line + char).width > 780) {
                        lines.push({ value: line });
                        line = '';
                    }
                    line += char;
                }
            }
            if (line) lines.push({ value: line });
        }
    }

    canvas.width = 880;
    canvas.height = 310 + items.length * 96 + lines.length * 36;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 880, canvas.height);
    ctx.fillStyle = '#10483c';
    ctx.fillRect(0, 0, 880, 108);
    ctx.fillStyle = '#fff';
    ctx.font = '800 32px Jakarta, sans-serif';
    ctx.fillText('Angga Jaya Grosir', 48, 67);
    ctx.font = '700 22px Jakarta, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(order.orderCode, 832, 65);
    ctx.textAlign = 'left';

    let y = 146;
    for (const { label, value } of lines) {
        ctx.fillStyle = label ? '#49665c' : '#132e27';
        ctx.font = label
            ? '700 20px Jakarta, sans-serif'
            : '500 24px Jakarta, sans-serif';
        ctx.fillText(label ?? value ?? '', 48, y + (label ? 6 : 0));
        y += 36;
    }
    y += 16;

    const row = (name: string, value: string) => {
        ctx.fillStyle = '#dde5df';
        ctx.fillRect(48, y, 784, 2);
        ctx.fillStyle = '#10483c';
        ctx.font = '700 24px Jakarta, sans-serif';
        ctx.fillText(name, 48, y + 40, 535);
        ctx.textAlign = 'right';
        ctx.fillText(value, 832, y + 40, 230);
        ctx.textAlign = 'left';
    };

    for (const item of items) {
        row(item.name, formatRupiah(lineTotal(item)));
        ctx.font = '500 21px Jakarta, sans-serif';
        const size = sizeOf(item);
        ctx.fillText(
            (size ? size + ' · ' : '') +
                `${formatQtyUnit(item.quantity, item.pack)} × ${formatRupiah(item.price)}`,
            48,
            y + 72,
        );
        y += 96;
    }
    row('Total sementara', formatRupiah(order.totalAmount));
    ctx.font = '500 21px Jakarta, sans-serif';
    ctx.fillText('Belum termasuk ongkir.', 48, y + 88);

    const link = document.createElement('a');
    link.download = `invoice-${order.orderCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function whatsappText(
    items: CartItem[],
    shipping: Shipping,
    order: CreatedOrder,
) {
    return [
        `Halo Admin Angga Jaya, saya ingin memesan (${order.orderCode}).`,
        ...items.map((item) => {
            const size = sizeOf(item);
            return `• ${item.name}${size ? ` (${size})` : ''} × ${formatQtyUnit(item.quantity, item.pack)}`;
        }),
        'Total sementara ' + formatRupiah(order.totalAmount),
        'Penerima ' + shipping.recipient.trim(),
        'Alamat ' + shipping.address.trim(),
        'Ekspedisi ' + shipping.courier.trim(),
        'Mohon konfirmasi stok dan ongkirnya. Invoice saya lampirkan.',
    ].join('\n');
}

/** Pesan galat dari server (422 validasi, 429 terlalu sering). */
function serverError(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (error.response?.status === 429) {
            return 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.';
        }
        const data = error.response?.data as
            | { message?: string; errors?: Record<string, string[]> }
            | undefined;
        const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
        if (first) return first;
        if (data?.message && error.response?.status === 422)
            return data.message;
    }

    return 'Invoice gagal dibuat. Periksa koneksi Anda, lalu coba lagi.';
}

function Steps({ stage }: Readonly<{ stage: number }>) {
    return (
        <ol>
            {['Keranjang', 'Pengiriman', 'Invoice'].map((name, i) => (
                <li
                    key={name}
                    className={i + 1 <= stage ? 'done' : ''}
                    aria-current={i + 1 === stage ? 'step' : undefined}
                >
                    <b>{i + 1 < stage ? <Icon name="Check" /> : i + 1}</b>
                    {name}
                </li>
            ))}
        </ol>
    );
}

function Receipt({ items }: Readonly<{ items: CartItem[] }>) {
    const panels = usePanels();
    const total = formatRupiah(cartTotal(items));

    return (
        <aside className="receipt">
            <div className="row">
                <h2>Ringkasan pesanan</h2>
                <button type="button" onClick={() => panels.open('cart')}>
                    Ubah
                </button>
            </div>
            {items.map((item) => {
                const size = sizeOf(item);
                return (
                    <div
                        className="reviewLine"
                        key={`${item.id}-${item.variantLabel}`}
                    >
                        <ImagePhoto src={item.image} alt="" />
                        <div>
                            <b>{item.name}</b>
                            <small>
                                {size ? `${size} · ` : ''}
                                {formatQtyUnit(item.quantity, item.pack)} ×{' '}
                                {formatRupiah(item.price)}
                            </small>
                        </div>
                        <strong>{formatRupiah(lineTotal(item))}</strong>
                    </div>
                );
            })}
            <div className="row">
                <span>Subtotal · {countLabel(items)}</span>
                <b>{total}</b>
            </div>
            <div className="row">
                <span>Ongkir</span>
                <span>Dikonfirmasi admin</span>
            </div>
            <div className="row grand">
                <b>Total sementara</b>
                <strong>{total}</strong>
            </div>
            <p>
                <Icon name="PackageCheck" />
                Admin akan mengecek stok, warna, dan biaya pengiriman sebelum
                pembayaran.
            </p>
        </aside>
    );
}

export default function Checkout() {
    const items = useCartItems();
    const wa = useWhatsapp();
    const [shipping, setShipping] = useState<Shipping>({
        recipient: '',
        address: '',
        courier: '',
    });
    const [saved, setSaved] = useState<SavedOrder | null>(null);
    const [loaded, setLoaded] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');
    const [downloaded, setDownloaded] = useState(false);
    const form = useRef<HTMLFormElement>(null);

    // Pulihkan data pengiriman dan pesanan dari sesi (mis. setelah muat ulang).
    useEffect(() => {
        const stored = readSession<Shipping>(SHIPPING_KEY);
        if (stored) setShipping((current) => ({ ...current, ...stored }));
        setSaved(readSession<SavedOrder>(ORDER_KEY));
        setLoaded(true);
    }, []);

    const signature = useMemo(
        () => signatureOf(items, shipping),
        [items, shipping],
    );

    // Keranjang berubah saat di tahap invoice: kembali ke formulir.
    const invoice = loaded && saved !== null && saved.signature === signature;
    useEffect(() => {
        if (!invoice) setDownloaded(false);
    }, [invoice]);

    useEffect(() => {
        window.scrollTo({ top: 0 });
    }, [invoice]);

    const update = (field: keyof Shipping, value: string) => {
        const next = { ...shipping, [field]: value };
        setShipping(next);
        writeSession(SHIPPING_KEY, next);
        form.current
            ?.querySelector<HTMLInputElement>(`[name="${field}"]`)
            ?.setCustomValidity('');
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const node = form.current;
        if (!node || sending) return;

        for (const field of Object.keys(LABELS) as (keyof Shipping)[]) {
            node.querySelector<HTMLInputElement>(
                `[name="${field}"]`,
            )?.setCustomValidity(shipping[field].trim() ? '' : REQUIRED);
        }
        if (!node.reportValidity()) return;

        // Data dan keranjang sama dengan pesanan sebelumnya: pakai ulang.
        const previous = readSession<SavedOrder>(ORDER_KEY);
        if (previous?.signature === signature) {
            setSaved(previous);
            return;
        }

        setSending(true);
        setError('');
        try {
            const response = await axios.post<{ data: CreatedOrder }>(
                '/checkout/wa-orders',
                {
                    name: shipping.recipient.trim(),
                    address: shipping.address.trim(),
                    expedition: shipping.courier.trim(),
                    items: items.map((item) => ({
                        id: item.id,
                        name: item.name,
                        size: item.variantLabel || 'Default',
                        pack: item.pack || 'Lusin',
                        price: item.price,
                        quantity: item.quantity,
                    })),
                },
            );
            const next = {
                signature,
                order: {
                    ...response.data.data,
                    totalAmount: Number(response.data.data.totalAmount),
                },
            };
            writeSession(ORDER_KEY, next);
            setSaved(next);
        } catch (failure) {
            setError(serverError(failure));
        } finally {
            setSending(false);
        }
    };

    if (loaded && !items.length) {
        return (
            <section className="wrap subpage" id="payment" data-view="checkout">
                <Head title="Checkout" />
                <h1>Checkout</h1>
                <EmptyState icon="ShoppingBag" text="Keranjang masih kosong." />
            </section>
        );
    }

    const order = invoice && saved ? saved.order : null;
    const stage = invoice ? 3 : 2;

    return (
        <section className="wrap subpage" id="payment" data-view="checkout">
            <Head title={invoice ? 'Invoice pesanan' : 'Checkout'} />
            <div className="paymentHead">
                <h1>
                    {invoice ? (
                        <>
                            Invoice <em>pesanan</em>
                        </>
                    ) : (
                        'Checkout'
                    )}
                </h1>
                <Steps stage={stage} />
            </div>
            <div className="checkoutGrid">
                <div className="addressForm">
                    {order ? (
                        <>
                            <p className="kicker">
                                <Icon name="CheckCheck" /> Invoice{' '}
                                {order.orderCode} siap diunduh
                            </p>
                            <h2>Teruskan ke WhatsApp</h2>
                            <p>
                                Unduh gambar invoice, lalu lampirkan di chat
                                admin untuk konfirmasi stok dan ongkir.
                            </p>
                            <div className="delivery">
                                <div className="row">
                                    <h3>
                                        <Icon name="MapPin" /> Tujuan pengiriman
                                    </h3>
                                    <a
                                        href="#payment"
                                        onClick={(event) => {
                                            event.preventDefault();
                                            setSaved(null);
                                        }}
                                    >
                                        Ubah
                                    </a>
                                </div>
                                <dl>
                                    {(
                                        Object.keys(
                                            LABELS,
                                        ) as (keyof Shipping)[]
                                    ).map((field) => (
                                        <Fragment key={field}>
                                            <dt>{LABELS[field]}</dt>
                                            <dd>{shipping[field].trim()}</dd>
                                        </Fragment>
                                    ))}
                                </dl>
                            </div>
                            <button
                                type="button"
                                className="btn primary"
                                id="invoice"
                                onClick={() =>
                                    downloadInvoice(
                                        items,
                                        shipping,
                                        order,
                                    ).then(() => setDownloaded(true))
                                }
                            >
                                <Icon name="ArrowDown" />
                                {downloaded
                                    ? 'Unduh kembali'
                                    : 'Unduh invoice (PNG)'}
                            </button>
                            <a
                                className="btn primary"
                                id="sendOrder"
                                target="_blank"
                                rel="noopener noreferrer"
                                href={
                                    downloaded
                                        ? wa.link(
                                              whatsappText(
                                                  items,
                                                  shipping,
                                                  order,
                                              ),
                                          )
                                        : undefined
                                }
                                onClick={() => {
                                    if (!downloaded) return;
                                    // Pesanan sudah diteruskan: kosongkan keranjang & sesi.
                                    window.setTimeout(() => {
                                        writeSession(SHIPPING_KEY, null);
                                        writeSession(ORDER_KEY, null);
                                        writeCart([]);
                                    }, 300);
                                }}
                            >
                                <Icon name="Wa" /> Buka WhatsApp admin
                            </a>
                            <p className="muted" id="status" role="status">
                                {downloaded
                                    ? 'Lampirkan gambar invoice secara manual sebelum mengirim pesan.'
                                    : 'Unduh invoice terlebih dahulu, lalu lampirkan di chat admin.'}
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="row">
                                <h2>Data pengiriman</h2>
                                <Icon name="Truck" />
                            </div>
                            <p>Lengkapi data penerima untuk membuat invoice.</p>
                            <form
                                id="delivery"
                                noValidate
                                ref={form}
                                onSubmit={submit}
                            >
                                <label>
                                    Nama penerima
                                    <input
                                        name="recipient"
                                        required
                                        maxLength={80}
                                        placeholder="Nama lengkap penerima"
                                        autoComplete="name"
                                        value={shipping.recipient}
                                        onChange={(event) =>
                                            update(
                                                'recipient',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label>
                                    Alamat lengkap
                                    <textarea
                                        name="address"
                                        rows={4}
                                        required
                                        maxLength={350}
                                        placeholder="Nama jalan, nomor rumah, kecamatan, kota, dan kode pos"
                                        value={shipping.address}
                                        onChange={(event) =>
                                            update(
                                                'address',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </label>
                                <label>
                                    Ekspedisi atau kargo
                                    <input
                                        name="courier"
                                        required
                                        maxLength={80}
                                        placeholder="Masukkan nama ekspedisi pilihan"
                                        value={shipping.courier}
                                        onChange={(event) =>
                                            update(
                                                'courier',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </label>
                                {error && (
                                    <p className="formError" role="alert">
                                        {error}
                                    </p>
                                )}
                                <button
                                    className="btn primary"
                                    disabled={sending || !loaded}
                                >
                                    {sending
                                        ? 'Membuat invoice…'
                                        : 'Buat invoice'}{' '}
                                    <Icon name="ArrowRight" />
                                </button>
                            </form>
                        </>
                    )}
                </div>
                <Receipt items={items} />
            </div>
        </section>
    );
}

Checkout.layout = storeLayout;
