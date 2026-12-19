import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    Image as ImageIcon,
    LayoutDashboard,
    LayoutGrid,
    Menu,
    MessageCircle,
    MessageSquareQuote,
    Package,
    Settings,
    Shapes,
    Truck,
    UserCircle,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const mainNavItems = [
    {
        href: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        isActive: (path: string) =>
            path === '/admin' || path === '/admin/dashboard',
    },
    {
        href: '/admin/products',
        label: 'Produk',
        icon: Package,
        isActive: (path: string) => path.startsWith('/admin/products'),
    },
    {
        href: '/admin/categories',
        label: 'Kategori',
        icon: Shapes,
        isActive: (path: string) => path.startsWith('/admin/categories'),
    },
    {
        href: '/admin/wa-orders',
        label: 'Pesanan WA',
        icon: MessageCircle,
        isActive: (path: string) => path.startsWith('/admin/wa-orders'),
    },
    {
        href: '/admin/banners',
        label: 'Spanduk',
        icon: ImageIcon,
        isActive: (path: string) => path.startsWith('/admin/banners'),
    },
];

const contentNavItems = [
    {
        href: '/admin/site-settings',
        label: 'Pengaturan Website',
        icon: Settings,
        isActive: (path: string) => path.startsWith('/admin/site-settings'),
    },
    {
        href: '/admin/home-categories',
        label: 'Kategori Utama',
        icon: LayoutGrid,
        isActive: (path: string) => path.startsWith('/admin/home-categories'),
    },
    {
        href: '/admin/brand-logos',
        label: 'Logo Merek',
        icon: Award,
        isActive: (path: string) => path.startsWith('/admin/brand-logos'),
    },
    {
        href: '/admin/testimonials',
        label: 'Testimoni',
        icon: MessageSquareQuote,
        isActive: (path: string) => path.startsWith('/admin/testimonials'),
    },
    {
        href: '/admin/shipment-proofs',
        label: 'Galeri Pengiriman',
        icon: Truck,
        isActive: (path: string) => path.startsWith('/admin/shipment-proofs'),
    },
];

const navGroups = [
    { label: 'Menu Utama', items: mainNavItems },
    { label: 'Konten Website', items: contentNavItems },
];

interface AdminSidebarProps {
    mobileOpen?: boolean;
    onMobileClose?: () => void;
}

export default function AdminSidebar(props: Readonly<AdminSidebarProps>) {
    const { mobileOpen = false, onMobileClose } = props;
    const { url } = usePage();
    const [desktopCollapsed, setDesktopCollapsed] = useState(false);
    const desktopSidebarRef = useRef<HTMLElement | null>(null);
    const mobileSidebarRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
            const target = event.target;

            if (!(target instanceof Node)) {
                return;
            }

            if (
                mobileOpen &&
                mobileSidebarRef.current !== null &&
                !mobileSidebarRef.current.contains(target)
            ) {
                onMobileClose?.();
            }

            if (
                !desktopCollapsed &&
                globalThis.innerWidth >= 768 &&
                desktopSidebarRef.current !== null &&
                !desktopSidebarRef.current.contains(target)
            ) {
                setDesktopCollapsed(true);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('touchstart', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('touchstart', handleOutsideClick);
        };
    }, [desktopCollapsed, mobileOpen, onMobileClose]);

    const renderContent = (isCollapsed: boolean) => (
        <>
            <div
                className={`flex items-center ${isCollapsed ? 'justify-center p-4' : 'justify-between p-6'}`}
            >
                {!isCollapsed && (
                    <Link
                        href="/admin"
                        className="flex min-w-0 items-center gap-2.5"
                    >
                        <img
                            src="/logo%20AJ.png"
                            alt=""
                            className="h-9 w-9 shrink-0"
                        />
                        <span className="font-headline truncate text-xl font-extrabold tracking-tight">
                            Angga Jaya
                        </span>
                    </Link>
                )}
                <button
                    type="button"
                    onClick={() => setDesktopCollapsed(!desktopCollapsed)}
                    className="hidden rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white md:block"
                    aria-label="Toggle menu"
                >
                    <Menu className="h-6 w-6" />
                </button>
            </div>

            {navGroups.map((group) => (
                <div
                    key={group.label}
                    className={`py-3 ${isCollapsed ? 'px-2' : 'px-4'}`}
                >
                    {isCollapsed ? (
                        <div className="mx-auto mb-2 h-px w-8 bg-white/10" />
                    ) : (
                        <p className="mb-3 px-2 text-xs font-bold tracking-widest text-white/50 uppercase">
                            {group.label}
                        </p>
                    )}
                    <nav className="flex flex-col space-y-1.5">
                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const active = item.isActive(url);

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={onMobileClose}
                                    title={isCollapsed ? item.label : undefined}
                                    className={`flex items-center rounded-xl p-3 text-sm transition-colors ${
                                        isCollapsed
                                            ? 'justify-center'
                                            : 'gap-3 px-4'
                                    } ${
                                        active
                                            ? 'bg-honey font-extrabold text-[#132e27]'
                                            : 'font-medium text-white/70 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <Icon className="h-5 w-5 shrink-0" />
                                    {!isCollapsed && (
                                        <span className="truncate">
                                            {item.label}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            ))}

            <div
                className={`mt-auto border-t border-white/10 p-5 ${isCollapsed ? 'flex justify-center' : ''}`}
            >
                <div
                    className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}
                >
                    <UserCircle className="h-10 w-10 shrink-0 text-white/70" />
                    {!isCollapsed && (
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                                Admin Utama
                            </p>
                            <p className="truncate text-xs text-white/50">
                                Grosir Curator
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside
                ref={desktopSidebarRef}
                className={`hidden flex-col bg-[#132e27] text-white transition-all duration-300 md:flex ${
                    desktopCollapsed ? 'w-20' : 'w-64'
                }`}
            >
                {renderContent(desktopCollapsed)}
            </aside>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Tutup menu"
                    className="fixed inset-0 z-40 bg-black/50 transition-opacity md:hidden"
                    onClick={onMobileClose}
                />
            )}

            {/* Mobile Sidebar Drawer */}
            <aside
                ref={mobileSidebarRef}
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto bg-[#132e27] text-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onMobileClose}
                    className="absolute top-4 right-4 rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="Tutup menu"
                >
                    <X className="h-5 w-5" />
                </button>

                {renderContent(false)}
            </aside>
        </>
    );
}
