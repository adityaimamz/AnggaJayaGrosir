import { useSite } from '@/hooks/useSite';
import PublicLayout from '@/Layouts/PublicLayout';
import { btn } from '@/lib/ui';
import { cn } from '@/lib/utils';
import { useWhatsapp } from '@/lib/whatsapp';
import type { AboutPageProps } from '@/types/domain';
import { Head } from '@inertiajs/react';
import { ChevronDown, MapPin, MessageCircle } from 'lucide-react';
import { useState } from 'react';

const BRANCH_PHOTOS = ['/cabang_1.jpeg', '/cabang_2.jpeg'];

const WORK = [
    [
        'Satu harga per kemasan',
        'Harga yang tampil adalah harga yang dibayar. Tidak ada harga coret atau tingkatan harga.',
    ],
    [
        'Stok dikonfirmasi admin',
        'Setiap pesanan dicek admin lewat WhatsApp sebelum pembayaran, termasuk warna dan ukuran.',
    ],
    [
        'Kirim lewat kargo pilihan',
        'Barang dipacking rapi di toko dan dikirim lewat ekspedisi atau kargo yang Anda pilih.',
    ],
];

// Hanya fakta yang sudah diketahui dari alur pesanan situs.
const FAQ = [
    [
        'Berapa minimal pembelian?',
        'Per kemasan sesuai artikel, umumnya 1 lusin atau ½ lusin. Satuan dan jumlah minimalnya tertulis di halaman produk.',
    ],
    [
        'Bagaimana cara memesan?',
        'Masukkan artikel ke keranjang, isi nama, alamat dan ekspedisi, unduh invoice, lalu kirim ke WhatsApp admin. Admin mengecek stok sebelum pembayaran.',
    ],
    [
        'Pengiriman lewat apa?',
        'Lewat ekspedisi atau kargo pilihan Anda ke seluruh Indonesia. Ongkir dicek admin setelah pesanan masuk.',
    ],
    [
        'Bisa datang langsung ke toko?',
        'Bisa. Alamat dan peta kedua toko ada di bagian Kunjungi toko di atas.',
    ],
];

const TOPICS = [
    [
        'stok',
        'Tanya stok',
        'Halo Admin Angga Jaya, saya mau tanya stok artikel: [nama artikel, ukuran, warna].',
    ],
    [
        'ongkir',
        'Tanya ongkir',
        'Halo Admin Angga Jaya, saya mau tanya ongkir ke [kota] lewat [nama kargo].',
    ],
    [
        'lain',
        'Lainnya',
        'Halo Admin Angga Jaya, saya mau tanya: [pertanyaan Anda].',
    ],
] as const;

export default function About({ facts }: Readonly<AboutPageProps>) {
    const { about, contact } = useSite();
    const whatsapp = useWhatsapp();
    const [open, setOpen] = useState(0);
    const [topic, setTopic] = useState<(typeof TOPICS)[number][0]>('stok');
    const message = TOPICS.find(([key]) => key === topic)?.[2] ?? '';

    const stats = [
        [facts.productCount, 'artikel'],
        [facts.brandCount, 'merek'],
        [facts.categoryCount, 'kategori'],
        [facts.branchCount, 'toko fisik'],
    ] as const;

    return (
        <PublicLayout>
            <Head title="Tentang Kami" />

            {/* Foto toko penuh + panel judul menumpuk */}
            <section className="relative bg-slate-300">
                <img
                    src={about.imageUrl ?? '/cabang_1.jpeg'}
                    alt="Toko Angga Jaya 1 di Ruko Pasar Jati Baru, Jatiuwung"
                    className="h-[260px] w-full object-cover object-[50%_35%] sm:h-[360px] lg:h-[520px]"
                />
                <div className="page-wrap relative -mt-16 lg:-mt-36">
                    <div className="max-w-[760px] rounded-t-[20px] bg-white px-0 pt-7 sm:px-8 lg:px-12 lg:pt-11">
                        <span className="text-brand-ink text-[13px] font-bold">
                            Tentang Kami
                        </span>
                        <h1 className="heading-tight mt-3 text-[36px] md:text-[56px]">
                            {about.title}
                        </h1>
                    </div>
                </div>
            </section>

            <div className="page-wrap pb-20 md:pb-28">
                <div className="grid gap-10 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-8">
                    <div className="max-w-[640px]">
                        {about.body
                            ?.split(/\n{2,}/)
                            .filter(Boolean)
                            .map((paragraph) => (
                                <p
                                    key={paragraph.slice(0, 32)}
                                    className="text-ink-soft mb-4 text-[17px] leading-relaxed md:text-lg"
                                >
                                    {paragraph}
                                </p>
                            ))}
                    </div>
                    <dl className="grid grid-cols-2 gap-y-6 self-start tabular-nums sm:grid-cols-4">
                        {stats.map(([value, label], index) => (
                            <div
                                key={label}
                                className={cn(
                                    'flex flex-col-reverse px-4',
                                    index % 2 === 0
                                        ? 'pl-0'
                                        : 'border-line border-l',
                                    index > 0 &&
                                        'sm:border-line sm:border-l sm:pl-4',
                                    index === 0 && 'sm:pl-0',
                                )}
                            >
                                <dt className="text-muted mt-2 text-[15px]">
                                    {label}
                                </dt>
                                <dd className="heading-tight text-[34px] md:text-[44px]">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>

                {/* Kunjungi toko */}
                <section id="hubungi" className="mt-16 scroll-mt-24 md:mt-24">
                    <div className="border-ink flex flex-wrap items-end justify-between gap-3 border-b pb-5">
                        <h2 className="heading-tight text-[30px] md:text-4xl">
                            Kunjungi toko
                        </h2>
                        {contact.hours && (
                            <span className="text-ink-soft text-[15px]">
                                {contact.hours}
                            </span>
                        )}
                    </div>
                    <div className="mt-7 grid gap-8 md:grid-cols-2">
                        {contact.branches.map((branch, index) => (
                            <article
                                key={branch.name}
                                className="flex flex-col gap-4"
                            >
                                {BRANCH_PHOTOS[index] && (
                                    <img
                                        src={BRANCH_PHOTOS[index]}
                                        alt={branch.name}
                                        loading="lazy"
                                        className="aspect-[16/10] w-full rounded-[18px] object-cover"
                                    />
                                )}
                                <div>
                                    <span className="text-muted text-[13px] font-bold tabular-nums">
                                        Toko {index + 1}
                                    </span>
                                    <h3 className="heading-tight mt-1.5 text-2xl">
                                        {branch.name}
                                    </h3>
                                    <p className="text-ink-soft mt-2 text-base leading-relaxed">
                                        {branch.address}
                                    </p>
                                    {branch.mapsUrl && (
                                        <a
                                            href={branch.mapsUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                btn.outline,
                                                'border-ink mt-4 h-12 px-[18px] text-[15px]',
                                            )}
                                        >
                                            <MapPin
                                                className="size-[18px]"
                                                aria-hidden="true"
                                            />
                                            Buka di Google Maps
                                        </a>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Cara kami bekerja */}
                <section className="mt-16 md:mt-24">
                    <h2 className="heading-tight text-[30px] md:text-4xl">
                        Cara kami bekerja
                    </h2>
                    <div className="mt-7 grid gap-8 md:grid-cols-3">
                        {WORK.map(([title, text], index) => (
                            <div
                                key={title}
                                className="border-ink border-t pt-5"
                            >
                                <span className="heading-tight text-brand text-[32px] tabular-nums">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                                <h3 className="heading-tight mt-3 text-xl">
                                    {title}
                                </h3>
                                <p className="text-ink-soft mt-2 text-base leading-relaxed">
                                    {text}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ + penyusun pesan WA */}
                <section className="mt-16 grid gap-12 md:mt-24 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
                    <div>
                        <h2 className="heading-tight text-[30px] md:text-4xl">
                            Pertanyaan yang sering masuk
                        </h2>
                        <div className="border-line mt-5 border-b">
                            {FAQ.map(([question, answer], index) => {
                                const expanded = open === index;
                                const id = `faq-${index}`;

                                return (
                                    <div
                                        key={question}
                                        className="border-line border-t"
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={expanded}
                                            aria-controls={id}
                                            onClick={() =>
                                                setOpen(expanded ? -1 : index)
                                            }
                                            className="flex min-h-[72px] w-full items-center justify-between gap-4 text-left text-[17px] font-bold md:text-[19px]"
                                        >
                                            {question}
                                            <ChevronDown
                                                className={cn(
                                                    'text-muted size-5 flex-none transition-transform',
                                                    expanded && 'rotate-180',
                                                )}
                                                aria-hidden="true"
                                            />
                                        </button>
                                        {expanded && (
                                            <p
                                                id={id}
                                                className="text-ink-soft pb-5 text-base leading-relaxed"
                                            >
                                                {answer}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="bg-paper flex flex-col gap-4 self-start rounded-[18px] p-6 md:p-8">
                        <h2 className="heading-tight text-[26px] md:text-[28px]">
                            Tulis pesan ke admin
                        </h2>
                        <p className="text-ink-soft text-base">
                            Pilih topik, pesan terisi otomatis di WhatsApp.
                        </p>
                        <div
                            role="group"
                            aria-label="Topik"
                            className="flex flex-wrap gap-2"
                        >
                            {TOPICS.map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    aria-pressed={topic === key}
                                    onClick={() => setTopic(key)}
                                    className={cn(
                                        'h-11 rounded-full border px-4 text-[15px] font-semibold',
                                        topic === key
                                            ? 'border-ink bg-ink text-white'
                                            : 'border-line-strong text-ink-soft bg-white',
                                    )}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div className="text-ink-soft rounded-xl bg-white px-5 py-4 text-[15px] leading-relaxed">
                            {message}
                        </div>
                        <a
                            href={whatsapp.link(message)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                                btn.wa,
                                'h-[54px] text-base tabular-nums',
                            )}
                        >
                            <MessageCircle
                                className="size-5"
                                aria-hidden="true"
                            />
                            Kirim ke {whatsapp.display}
                        </a>
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
