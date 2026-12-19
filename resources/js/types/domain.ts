export type HighlightBadge = 'TERLARIS' | 'BARU';

export interface CategorySummary {
    id: number;
    name: string;
    slug: string;
}

export interface ProductVariant {
    options: Record<string, string>;
    price: number;
    stock: number;
}

export interface AdminCategoryRow extends CategorySummary {
    productCount: number;
}

export interface ProductSummary {
    id: number;
    name: string;
    slug: string;
    variantTypes: string[];
    variants: ProductVariant[];
    minPrice: number;
    maxPrice: number;
    image: string | null;
    images: string[];
    minOrder: string | null;
    minOrderQty: number;
    badge: string | null;
    /** Badge kartu produk versi baru (null = tanpa badge). */
    highlightBadge: HighlightBadge | null;
    /** Satuan jual ternormalisasi dari minOrder, mis. "Lusin" / "½ Lusin". */
    unitLabel: string;
    isNew: boolean;
    isBestSeller: boolean;
    category: CategorySummary;
    brand?: { kode: string; keterangan: string } | null;
}

export interface SizeGuide {
    columns: string[];
    rows: { label: string; values: string[] }[];
}

export interface ProductDetail extends ProductSummary {
    description: string | null;
    features: string[];
    featureDescriptions: string[];
    sizeGuide?: SizeGuide | null;
    stock?: number; // fallback for backwards comp during refactor (though not used)
    totalStock: number;
}

export interface CartItem {
    id: number;
    name: string;
    variantLabel: string;
    pack: string;
    minQuantity?: number;
    price: number;
    quantity: number;
    image: string | null;
    /** Untuk tautan ke halaman produk (item lama mungkin belum punya). */
    slug?: string;
    categoryName?: string;
}

export interface WishlistItem {
    id: number;
    name: string;
    slug: string;
    image: string | null;
    minPrice: number;
    maxPrice: number;
    categoryName: string;
    /** Ditambahkan saat revamp; item lama di localStorage belum punya. */
    unitLabel?: string;
    sizes?: string[];
}

/** Props halaman detail produk. */
export interface ProductDetailPageProps {
    product: ProductDetail;
    related: ProductSummary[];
}

export interface AdminProductRow {
    id: number;
    name: string;
    slug: string;
    variantTypes: string[];
    variants: ProductVariant[];
    minPrice: number;
    maxPrice: number;
    totalStock: number;
    stock?: number;
    features?: string[];
    featureDescriptions?: string[];
    minOrder?: string | null;
    minOrderQty?: number;
    badge?: string | null;
    highlightBadge?: HighlightBadge | null;
    unitLabel?: string;
    description?: string | null;
    image: string | null;
    images: string[];
    imagePaths?: string[];
    isNew?: boolean;
    isBestSeller?: boolean;
    isActive?: boolean;
    brandId?: number | null;
    brandKode?: string | null;
    sizeGuide?: SizeGuide | null;
    category: CategorySummary;
}

export interface AdminCategoryOption {
    id: number;
    name: string;
}

export interface BrandOption {
    id: number;
    kode: string;
    keterangan: string;
}

export interface WhatsappOrderItem {
    id: number;
    name: string;
    size: string; // Left as size in WhatsappOrderItem? Let's alter to variantLabel later if needed or keep size alias for label. Let's make it size in WhatsappOrderItem for now to avoid altering the DB column if we only map to 'size' in the request. Actually it's just a label text sent to WA. Let's make it `size: string;` for WhatsappOrderItem just so TS is happy without DB changes for WA Orders
    pack: string;
    price: number;
    quantity: number;
    subtotal: number;
}

export interface AdminWhatsappOrderRow {
    id: number;
    orderCode: string;
    customerName: string;
    address: string;
    expedition: string;
    totalAmount: number;
    status: string;
    items: WhatsappOrderItem[];
    totalItems: number;
    createdAt: string | null;
}

export interface PaginatorLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface LengthAwarePaginated<T> {
    data: T[];
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginatorLink[];
}

export interface Banner {
    id: number;
    image_url: string;
    sort_order: number;
    is_active: boolean;
}

/* ---------------------------------------------------------------------------
 * Konten CMS (revamp). Sumber: App\Support\SiteSettings::toProps(),
 * HomeCategoryResource, TestimonialResource, ShipmentProofResource.
 * ------------------------------------------------------------------------- */

export interface SiteStat {
    value: string;
    label: string;
}

export interface SiteBranch {
    name: string;
    address: string;
    mapsUrl: string | null;
}

/** Shared prop `site` dari HandleInertiaRequests (tersedia di semua halaman). */
export interface SiteSettings {
    announcement: { enabled: boolean; items: string[] };
    hero: {
        eyebrow: string | null;
        /** Baris pertama judul hero. */
        title: string;
        /** Teks sorotan setelah "untuk", tampil miring dengan garis bawah. */
        accent: string | null;
        subtitle: string | null;
        imageUrl: string | null;
        stats: SiteStat[];
    };
    contact: {
        whatsappNumber: string;
        phoneDisplay: string | null;
        hours: string | null;
        branches: SiteBranch[];
    };
    social: {
        instagram: string | null;
        facebook: string | null;
        tiktok: string | null;
    };
    footer: { description: string | null };
    about: { title: string; body: string | null; imageUrl: string | null };
}

/** Shared prop `navCategories`: kategori utama untuk menu dan footer. */
export interface NavCategory {
    title: string;
    /** Slug kategori katalog; null bila kategori utama belum ditautkan. */
    slug: string | null;
    /** Foto yang diunggah admin (null = ilustrasi bawaan toko). */
    imageUrl: string | null;
}

export interface HomeCategoryItem {
    id: number;
    title: string;
    categoryId: number | null;
    categorySlug: string | null;
    categoryName: string | null;
    /** Gambar yang diunggah admin, atau foto produk terbaru di kategori itu. */
    imageUrl: string | null;
    hasCustomImage: boolean;
    productCount: number;
    sortOrder: number;
    isActive: boolean;
}

export interface TestimonialItem {
    id: number;
    customerName: string;
    shopName: string | null;
    cityRole: string | null;
    review: string;
    photoUrl: string | null;
    sortOrder: number;
    isActive: boolean;
}

export interface ShipmentProofItem {
    id: number;
    imageUrl: string | null;
    caption: string | null;
    sortOrder: number;
    isActive: boolean;
}

/** Urutan katalog: Terlaris, Produk terbaru, Harga terendah, Harga tertinggi. */
export type CatalogSort = 'best' | 'newest' | 'low' | 'high';

/** Props halaman katalog /products (HomeController, page "Store/Catalog"). */
export interface CatalogPageProps {
    products: LengthAwarePaginated<ProductSummary>;
    /** Kategori utama beranda dulu (judul pendek), sisanya urut nama. */
    categories: CategorySummary[];
    brands: BrandOption[];
    filters: {
        search: string;
        /** Slug kategori yang dipilih (boleh lebih dari satu). */
        category: string[];
        /** Kode merek yang dipilih (boleh lebih dari satu). */
        brand: string[];
        sort: CatalogSort;
    };
}

/** Props halaman "artikel tidak ditemukan" (404 di /product/{slug}). */
export interface ProductNotFoundProps {
    keyword: string;
    suggestions: ProductSummary[];
}

/** Logo merek berjalan di beranda (maks. 6, diunggah admin). */
export interface BrandLogoItem {
    id: number;
    name: string;
    imageUrl: string | null;
    sortOrder: number;
    isActive: boolean;
}

/** Props beranda (LandingController, page "Store/Home"). */
export interface LandingPageProps {
    homeCategories: HomeCategoryItem[];
    /** Tab "Semua" di "Produk terlaris" (maks. 6). */
    featured: ProductSummary[];
    /** Tab per kategori: slug kategori => maks. 6 produk. */
    categoryProducts: Record<string, ProductSummary[]>;
    brandLogos: BrandLogoItem[];
}

/** Props admin Logo Merek. */
export interface AdminBrandLogosProps {
    brandLogos: BrandLogoItem[];
    maxLogos: number;
}

/** Props halaman /testimoni. */
export interface TestimonialPageProps {
    testimonials: TestimonialItem[];
    shipmentProofs: ShipmentProofItem[];
}

/** Props admin Pengaturan Website. Nilai mentah (snake_case) untuk form. */
export interface AdminSiteSettingsProps {
    settings: Record<string, Record<string, unknown>>;
    imageUrls: { hero: string | null; about: string | null };
}
