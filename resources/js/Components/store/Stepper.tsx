import { cn } from '@/lib/utils';
import { Minus, Plus } from 'lucide-react';

interface StepperProps {
    value: number;
    onDecrease: () => void;
    onIncrease: () => void;
    /** Nama yang dibacakan, mis. "ukuran M". */
    label: string;
    canDecrease?: boolean;
    size?: 'md' | 'lg';
    className?: string;
}

/** Stepper jumlah bergaris (board A2: tombol 40–44px, angka tebal). */
export default function Stepper({
    value,
    onDecrease,
    onIncrease,
    label,
    canDecrease = true,
    size = 'md',
    className,
}: Readonly<StepperProps>) {
    const box = size === 'lg' ? 'size-11' : 'size-10';

    return (
        <div
            className={cn(
                'border-line-strong inline-flex items-center overflow-hidden rounded-xl border bg-white',
                className,
            )}
        >
            <button
                type="button"
                onClick={onDecrease}
                disabled={!canDecrease}
                aria-label={`Kurangi ${label}`}
                className={cn(
                    box,
                    'text-ink flex items-center justify-center disabled:text-slate-300',
                )}
            >
                <Minus className="size-4" aria-hidden="true" />
            </button>
            <span
                className={cn(
                    'min-w-9 text-center font-extrabold tabular-nums',
                    size === 'lg' && 'min-w-11 text-[17px]',
                )}
                aria-live="polite"
            >
                {value}
            </span>
            <button
                type="button"
                onClick={onIncrease}
                aria-label={`Tambah ${label}`}
                className={cn(box, 'text-ink flex items-center justify-center')}
            >
                <Plus className="size-4" aria-hidden="true" />
            </button>
        </div>
    );
}
