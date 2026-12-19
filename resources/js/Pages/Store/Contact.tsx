import Icon from '@/Components/Storefront/Icon';
import { Branches } from '@/Components/Storefront/Sections';
import { HashLink } from '@/Components/Storefront/SiteParts';
import { useSite } from '@/hooks/useSite';
import { storeLayout } from '@/Layouts/StoreLayout';
import { useWhatsapp } from '@/lib/whatsapp';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

const TOPICS = ['Stok produk', 'Ongkir', 'Lainnya'];

/** Draf pesan awal per topik (bisa diubah pelanggan). */
const DRAFTS = [
    'Halo Admin Angga Jaya, apakah [nama produk] ukuran [ukuran] warna [warna] masih tersedia?',
    'Halo Admin Angga Jaya, berapa ongkir ke [kota] untuk [jumlah] lusin lewat [ekspedisi]?',
    'Halo Admin Angga Jaya, saya ingin bertanya tentang ',
];

export default function Contact() {
    const { contact } = useSite();
    const wa = useWhatsapp();
    const [topic, setTopic] = useState(0);
    const [drafts, setDrafts] = useState(DRAFTS);
    const text = drafts[topic].trim();

    return (
        <section className="wrap subpage" data-view="hubungi-kami">
            <Head title="Ada yang bisa kami bantu?" />
            <div className="support">
                <div>
                    <p className="kicker">Hubungi kami</p>
                    <h1>
                        Ada yang bisa <br />
                        kami <em>bantu?</em>
                    </h1>
                    <p>
                        Tanyakan stok, warna, atau biaya pengiriman langsung ke
                        admin Angga Jaya.
                    </p>
                    {contact.hours && (
                        <strong>
                            <Icon name="Clock3" />
                            {contact.hours}
                        </strong>
                    )}
                    <HashLink className="more" href="/#pesan">
                        Lihat cara pesan
                        <Icon name="ArrowUpRight" />
                    </HashLink>
                </div>
                <div className="compose">
                    <h2>
                        <Icon name="Wa" />
                        Chat dengan admin
                    </h2>
                    <div className="tabs" id="topics">
                        {TOPICS.map((label, index) => (
                            <button
                                type="button"
                                key={label}
                                aria-pressed={topic === index}
                                onClick={() => setTopic(index)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <label htmlFor="message">Pesan Anda</label>
                    <textarea
                        id="message"
                        rows={4}
                        maxLength={800}
                        value={drafts[topic]}
                        onChange={(event) =>
                            setDrafts((current) =>
                                current.map((draft, index) =>
                                    index === topic
                                        ? event.target.value
                                        : draft,
                                ),
                            )
                        }
                    />
                    <a
                        className="btn primary"
                        id="draft"
                        target="_blank"
                        rel="noopener noreferrer"
                        href={text ? wa.link(text) : undefined}
                    >
                        Buka WhatsApp
                        <Icon name="ArrowUpRight" />
                    </a>
                </div>
            </div>
            <Branches />
        </section>
    );
}

Contact.layout = storeLayout;
