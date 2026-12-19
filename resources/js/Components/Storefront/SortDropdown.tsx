import Icon from '@/Components/Storefront/Icon';
import type { CatalogSort } from '@/types/domain';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
    { value: 'best', label: 'Terlaris' },
    { value: 'newest', label: 'Produk terbaru' },
    { value: 'low', label: 'Harga terendah' },
    { value: 'high', label: 'Harga tertinggi' },
];

interface SortDropdownProps {
    value: CatalogSort;
    onChange: (value: CatalogSort) => void;
    id?: string;
}

/** Dropdown kustom urutan produk pengganti `<select>` bawaan peramban. */
export default function SortDropdown({
    value,
    onChange,
    id = 'sort',
}: Readonly<SortDropdownProps>) {
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() =>
        Math.max(
            0,
            SORT_OPTIONS.findIndex((option) => option.value === value),
        ),
    );
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const listboxId = useId();
    const current =
        SORT_OPTIONS.find((option) => option.value === value) ??
        SORT_OPTIONS[0];

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('pointerdown', onPointerDown);

        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);

    useEffect(() => {
        if (open) {
            optionRefs.current[activeIndex]?.focus();
        }
    }, [open, activeIndex]);

    const toggleOpen = () => {
        if (!open) {
            const selected = SORT_OPTIONS.findIndex(
                (option) => option.value === value,
            );
            setActiveIndex(selected >= 0 ? selected : 0);
        }
        setOpen((prev) => !prev);
    };

    const select = (next: CatalogSort) => {
        setOpen(false);
        if (next !== value) onChange(next);
        triggerRef.current?.focus();
    };

    const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const selected = SORT_OPTIONS.findIndex(
                (option) => option.value === value,
            );
            setActiveIndex(selected >= 0 ? selected : 0);
            setOpen(true);
        }
    };

    const onMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
        const last = SORT_OPTIONS.length - 1;

        if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false);
            triggerRef.current?.focus();
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (prev >= last ? 0 : prev + 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (prev <= 0 ? last : prev - 1));
        } else if (event.key === 'Home') {
            event.preventDefault();
            setActiveIndex(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            setActiveIndex(last);
        }
    };

    return (
        <div className="sortMenu" ref={wrapperRef}>
            <button
                type="button"
                id={id}
                ref={triggerRef}
                className="sortTrigger"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listboxId : undefined}
                aria-label={`Urutkan produk: ${current.label}`}
                onClick={toggleOpen}
                onKeyDown={onTriggerKeyDown}
            >
                <span>{current.label}</span>
                <Icon name="ChevronDown" />
            </button>
            {open && (
                <ul
                    id={listboxId}
                    role="listbox"
                    aria-label="Pilihan urutan produk"
                    className="sortList"
                    onKeyDown={onMenuKeyDown}
                >
                    {SORT_OPTIONS.map((option, index) => {
                        const selected = option.value === value;

                        return (
                            <li key={option.value} role="none">
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    ref={(el) => {
                                        optionRefs.current[index] = el;
                                    }}
                                    tabIndex={index === activeIndex ? 0 : -1}
                                    onClick={() => select(option.value)}
                                >
                                    <span>{option.label}</span>
                                    {selected && <Icon name="Check" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
