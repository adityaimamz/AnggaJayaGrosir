/**
 * Tipe khusus panel admin CMS (revamp). Kontrak data lain ada di domain.ts.
 */
import type {
    CategorySummary,
    HomeCategoryItem,
    ShipmentProofItem,
    TestimonialItem,
} from './domain';

export type SiteSettingsGroup =
    | 'announcement'
    | 'hero'
    | 'contact'
    | 'social'
    | 'footer'
    | 'about';

/** Nilai mentah (snake_case) per grup, sesuai config/site.php. */
export interface RawSiteStat {
    value: string;
    label: string;
}

export interface RawSiteBranch {
    name: string;
    address: string;
    maps_url: string | null;
}

export interface RawSiteSettings {
    announcement: { enabled: boolean; items: string[] };
    hero: {
        eyebrow: string | null;
        title: string;
        accent: string | null;
        subtitle: string | null;
        image_path: string | null;
        stats: RawSiteStat[];
    };
    contact: {
        whatsapp_number: string;
        phone_display: string | null;
        hours: string | null;
        branches: RawSiteBranch[];
    };
    social: {
        instagram: string | null;
        facebook: string | null;
        tiktok: string | null;
    };
    footer: { description: string | null };
    about: { title: string; body: string | null; image_path: string | null };
}

export interface AdminHomeCategoriesProps {
    homeCategories: HomeCategoryItem[];
    categoryOptions: CategorySummary[];
    landingLimit: number;
}

export interface AdminTestimonialsProps {
    testimonials: TestimonialItem[];
}

export interface AdminShipmentProofsProps {
    shipmentProofs: ShipmentProofItem[];
}
