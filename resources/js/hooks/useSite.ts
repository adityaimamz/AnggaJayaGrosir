import type { PageProps } from '@/types';
import type { NavCategory, SiteSettings } from '@/types/domain';
import { usePage } from '@inertiajs/react';

export function useSite(): SiteSettings {
    return usePage<PageProps>().props.site;
}

export function useNavCategories(): NavCategory[] {
    return usePage<PageProps>().props.navCategories ?? [];
}
