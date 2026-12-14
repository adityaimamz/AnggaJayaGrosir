import { useSite } from '@/hooks/useSite';

/** Tautan wa.me; `text` diisi sebagai pesan awal. */
export function waLink(number: string, text?: string): string {
    const digits = number.replace(/\D/g, '');
    const query = text ? `?text=${encodeURIComponent(text)}` : '';

    return `https://wa.me/${digits}${query}`;
}

/** 6285133842871 -> 0851-3384-2871 (dipakai bila CMS tidak mengisi tampilan). */
function formatLocal(number: string): string {
    const local = number.replace(/\D/g, '').replace(/^62/, '0');

    return local.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}

/**
 * Kontak WhatsApp dari CMS (`site.contact`), fallback ke VITE_WHATSAPP_NUMBER.
 */
export function useWhatsapp() {
    const { contact } = useSite();
    const number: string =
        contact.whatsappNumber ||
        (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ||
        '';

    return {
        number,
        display: contact.phoneDisplay || formatLocal(number),
        hours: contact.hours,
        link: (text?: string) => waLink(number, text),
    };
}
