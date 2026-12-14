import Marquee from '@/Components/store/Marquee';
import { useSite } from '@/hooks/useSite';

/** Pita merah berjalan dari `site.announcement` (diatur di CMS). */
export default function AnnouncementBar() {
    const { announcement } = useSite();
    const items = announcement.items.filter((item) => item.trim() !== '');

    if (!announcement.enabled || items.length === 0) {
        return null;
    }

    return (
        <div className="bg-brand flex h-[34px] items-center text-white md:h-[38px]">
            <Marquee
                label="Pengumuman"
                className="w-full"
                gapClassName="gap-14 pr-14 pl-6"
            >
                {items.map((item, index) => (
                    <span
                        key={`${item}-${index}`}
                        className="text-[13px] font-medium whitespace-nowrap md:text-sm"
                    >
                        {item}
                    </span>
                ))}
            </Marquee>
        </div>
    );
}
