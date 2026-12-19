import Icon from '@/Components/Storefront/Icon';
import { EmptyState } from '@/Components/Storefront/PanelDialog';
import { usePanels } from '@/Components/Storefront/panels';
import { ContactBand } from '@/Components/Storefront/Sections';
import { storeLayout } from '@/Layouts/StoreLayout';
import { initials } from '@/lib/shop';
import type {
    ShipmentProofItem,
    TestimonialItem,
    TestimonialPageProps,
} from '@/types/domain';
import { Head } from '@inertiajs/react';
import { useState, type CSSProperties } from 'react';

type Tile =
    | { kind: 'review'; item: TestimonialItem }
    | { kind: 'photo'; item: ShipmentProofItem };

const TABS = ['Semua', 'Ulasan', 'Foto pengiriman'] as const;

/** Ulasan dan foto diselang-seling seperti dinding di desain. */
function interleave(
    reviews: TestimonialItem[],
    photos: ShipmentProofItem[],
): Tile[] {
    const tiles: Tile[] = [];
    const length = Math.max(reviews.length, photos.length);

    for (let i = 0; i < length; i++) {
        if (reviews[i]) tiles.push({ kind: 'review', item: reviews[i] });
        if (photos[i]) tiles.push({ kind: 'photo', item: photos[i] });
    }

    return tiles;
}

const photoStyle = (url: string): CSSProperties => ({
    background: `center / cover url("${url.replaceAll('"', '%22')}")`,
});

export default function Testimonials({
    testimonials,
    shipmentProofs,
}: Readonly<TestimonialPageProps>) {
    const panels = usePanels();
    const [tab, setTab] = useState(0);
    const photos = shipmentProofs.filter((proof) => proof.imageUrl);
    const tiles = interleave(testimonials, photos);
    const tabs = TABS.map((label, index) => ({ label, index })).filter(
        ({ index }) =>
            index === 0 ||
            (index === 1 ? testimonials.length > 0 : photos.length > 0),
    );

    return (
        <section className="wrap subpage" data-view="testimoni">
            <Head title="Cerita pelanggan" />
            <div className="reviews-heading">
                <p className="kicker">Testimoni</p>
                <h1>
                    Cerita <em>pelanggan</em>
                </h1>
                <p>Ulasan dan foto pengiriman dari pelanggan Angga Jaya.</p>
            </div>
            {tiles.length > 0 ? (
                <>
                    {tabs.length > 2 && (
                        <div className="tabs" id="reviews">
                            {tabs.map(({ label, index }) => (
                                <button
                                    type="button"
                                    key={label}
                                    aria-pressed={tab === index}
                                    onClick={() => setTab(index)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="wall">
                        {tiles.map((tile) =>
                            tile.kind === 'review' ? (
                                <figure
                                    key={`r${tile.item.id}`}
                                    hidden={tab === 2}
                                >
                                    <blockquote>
                                        “{tile.item.review}”
                                    </blockquote>
                                    <figcaption>
                                        <b>
                                            {initials(tile.item.customerName)}
                                        </b>
                                        {tile.item.customerName}
                                        {tile.item.cityRole && (
                                            <small>{tile.item.cityRole}</small>
                                        )}
                                    </figcaption>
                                </figure>
                            ) : (
                                <button
                                    type="button"
                                    key={`p${tile.item.id}`}
                                    className="packing"
                                    hidden={tab === 1}
                                    style={photoStyle(tile.item.imageUrl ?? '')}
                                    onClick={() =>
                                        panels.open({
                                            title:
                                                tile.item.caption ||
                                                'Foto pengiriman',
                                            body: (
                                                <div
                                                    className="packing zoom"
                                                    role="img"
                                                    aria-label={
                                                        tile.item.caption ||
                                                        'Foto pengiriman'
                                                    }
                                                    style={photoStyle(
                                                        tile.item.imageUrl ??
                                                            '',
                                                    )}
                                                />
                                            ),
                                        })
                                    }
                                >
                                    <span>
                                        {tile.item.caption || 'Foto pengiriman'}
                                    </span>
                                    <Icon name="ArrowUpRight" />
                                </button>
                            ),
                        )}
                    </div>
                </>
            ) : (
                <EmptyState
                    icon="Store"
                    text="Belum ada ulasan atau foto pengiriman."
                />
            )}
            <ContactBand
                title="Pernah belanja di Angga Jaya?"
                text="Ceritakan pengalaman Anda kepada admin."
                label="Kirim ulasan"
                linkId="reviewLink"
                message="Halo Admin Angga Jaya, saya ingin berbagi pengalaman belanja."
            />
        </section>
    );
}

Testimonials.layout = storeLayout;
