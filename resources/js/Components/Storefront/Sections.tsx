import Icon from '@/Components/Storefront/Icon';
import { BranchAddress } from '@/Components/Storefront/SiteParts';
import { useSite } from '@/hooks/useSite';
import { CHAT_MESSAGE } from '@/lib/shop';
import { useWhatsapp } from '@/lib/whatsapp';
import curugPhoto from '../../../store/images/curug.webp';
import tokoPhoto from '../../../store/images/toko.webp';

/** Foto cabang sesuai urutan di CMS: 1 = Jatiuwung, 2 = Curug. */
const BRANCH_PHOTOS = [tokoPhoto, curugPhoto];

/** Band hijau ajakan chat (`.contact`). */
export function ContactBand({
    title = 'Butuh bantuan belanja?',
    text,
    label = 'Chat WhatsApp',
    message = CHAT_MESSAGE,
    linkId,
}: Readonly<{
    title?: string;
    text?: string;
    label?: string;
    message?: string;
    linkId?: string;
}>) {
    const wa = useWhatsapp();
    const { contact } = useSite();
    const line =
        text ?? (contact.hours ? `Admin tersedia ${contact.hours}.` : '');

    return (
        <div className="contact">
            <div>
                <h2>{title}</h2>
                {line && <p id={text ? undefined : 'availability'}>{line}</p>}
            </div>
            <a
                className="btn"
                id={linkId}
                href={wa.link(message)}
                target="_blank"
                rel="noopener noreferrer"
            >
                <Icon name="Wa" /> {label}
            </a>
        </div>
    );
}

/** "Kunjungi toko kami": kartu cabang berfoto (Tentang Kami, Hubungi Kami). */
export function Branches() {
    const { contact } = useSite();

    if (!contact.branches.length) return null;

    return (
        <div className="branches" id="cabang">
            <h2>
                Kunjungi <em>toko kami</em>
            </h2>
            {contact.branches.map((branch, index) => (
                <div key={branch.name}>
                    <img
                        alt={branch.name}
                        src={BRANCH_PHOTOS[index] ?? tokoPhoto}
                        loading="lazy"
                    />
                    <div>
                        <BranchAddress {...branch} />
                    </div>
                </div>
            ))}
        </div>
    );
}
