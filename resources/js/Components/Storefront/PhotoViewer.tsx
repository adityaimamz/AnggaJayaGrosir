import Icon from '@/Components/Storefront/Icon';
import { ImagePhoto } from '@/Components/Storefront/Photo';
import {
    useCallback,
    useEffect,
    useReducer,
    useRef,
    useState,
    type CSSProperties,
} from 'react';

interface PhotoViewerProps {
    name: string;
    photos: (string | null)[];
    index: number;
    open: boolean;
    onIndex: (index: number) => void;
    onClose: () => void;
}

interface Point {
    x: number;
    y: number;
    origin: number;
    vertical: number;
    hit: boolean;
}

const MAX_SCALE = 4;

/**
 * Galeri layar penuh dengan perbesaran (`<dialog id="viewer">`): tombol −/+,
 * roda tetikus, cubit, geser saat diperbesar, ketuk ganda, panah kiri/kanan,
 * dan usap untuk pindah foto saat tidak diperbesar.
 */
export default function PhotoViewer({
    name,
    photos,
    index,
    open,
    onIndex,
    onClose,
}: Readonly<PhotoViewerProps>) {
    const dialog = useRef<HTMLDialogElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const image = useRef<HTMLButtonElement>(null);
    const view = useRef({ scale: 1, x: 0, y: 0 });
    const pointers = useRef(new Map<number, Point>());
    const gesture = useRef({ moved: false, pinch: 0 });
    const [ratios, setRatios] = useState<Record<string, number>>({});
    const [, render] = useReducer((n: number) => n + 1, 0);
    const count = photos.length;
    const currentSrc = photos[index];
    const currentRatio = currentSrc ? ratios[currentSrc] : undefined;

    const recordRatio = useCallback(
        (src: string | null, img: HTMLImageElement) => {
            if (!src || !img.naturalWidth || !img.naturalHeight) return;
            const ratio = img.naturalWidth / img.naturalHeight;
            setRatios((prev) =>
                prev[src] === ratio ? prev : { ...prev, [src]: ratio },
            );
        },
        [],
    );

    const zoom = useCallback((level: number, focusX = 0, focusY = 0) => {
        const node = image.current;
        const area = stage.current;
        if (!node || !area) return;

        const current = view.current;
        const next = Math.min(MAX_SCALE, Math.max(1, level));
        const limitX = Math.max(
            0,
            (node.offsetWidth * next - area.clientWidth) / 2,
        );
        const limitY = Math.max(
            0,
            (node.offsetHeight * next - area.clientHeight) / 2,
        );
        const clamp = (value: number, limit: number) =>
            Math.max(-limit, Math.min(value, limit));

        view.current = {
            x: clamp(
                focusX + ((current.x - focusX) * next) / current.scale,
                limitX,
            ),
            y: clamp(
                focusY + ((current.y - focusY) * next) / current.scale,
                limitY,
            ),
            scale: next,
        };
        render();
    }, []);

    const change = useCallback(
        (next: number) => {
            onIndex((next + count) % count);
            view.current = { scale: 1, x: 0, y: 0 };
            render();
        },
        [count, onIndex],
    );

    useEffect(() => {
        const node = dialog.current;
        if (!node) return;

        if (open && !node.open) {
            view.current = { scale: 1, x: 0, y: 0 };
            render();
            node.showModal();
        } else if (!open && node.open) {
            node.close();
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const reflow = () => zoom(view.current.scale);
        window.addEventListener('resize', reflow);

        return () => window.removeEventListener('resize', reflow);
    }, [open, zoom]);

    // Roda tetikus perlu listener non-pasif agar halaman tidak ikut bergulir.
    useEffect(() => {
        const area = stage.current;
        if (!area || !open) return;

        const onWheel = (event: WheelEvent) => {
            event.preventDefault();
            focusZoom(
                view.current.scale + (event.deltaY < 0 ? 0.25 : -0.25),
                event,
            );
        };
        area.addEventListener('wheel', onWheel, { passive: false });

        return () => area.removeEventListener('wheel', onWheel);
    });

    const focusZoom = (
        level: number,
        event: { clientX: number; clientY: number },
    ) => {
        const area = stage.current;
        if (!area) return;

        const rect = area.getBoundingClientRect();
        zoom(
            level,
            event.clientX - rect.left - area.clientWidth / 2,
            event.clientY - rect.top - area.clientHeight / 2,
        );
    };

    const distance = () => {
        const [a, b] = [...pointers.current.values()];

        return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const { scale, x, y } = view.current;

    return (
        <dialog
            id="viewer"
            ref={dialog}
            aria-label={`${name}, foto ${index + 1} dari ${count}`}
            onClose={onClose}
            onKeyDown={(event) => {
                const action = {
                    ArrowLeft: () => change(index - 1),
                    ArrowRight: () => change(index + 1),
                    '+': () => zoom(scale + 0.5),
                    '-': () => zoom(scale - 0.5),
                    '0': () => zoom(1),
                }[event.key];

                if (action) {
                    event.preventDefault();
                    action();
                }
            }}
        >
            {open && (
                <>
                    <div className="tools">
                        <button
                            type="button"
                            aria-label="Perkecil"
                            id="less"
                            disabled={scale === 1}
                            onClick={() => zoom(scale - 0.5)}
                        >
                            <Icon name="Minus" />
                        </button>
                        <output id="percent">{Math.round(100 * scale)}%</output>
                        <button
                            type="button"
                            id="moreZoom"
                            aria-label="Perbesar"
                            disabled={scale === MAX_SCALE}
                            onClick={() => zoom(scale + 0.5)}
                        >
                            <Icon name="Plus" />
                        </button>
                        <button
                            type="button"
                            id="normal"
                            onClick={() => zoom(1)}
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            id="exitPhoto"
                            aria-label="Tutup galeri"
                            onClick={onClose}
                        >
                            <Icon name="X" />
                        </button>
                    </div>
                    <div
                        className="stage"
                        ref={stage}
                        onPointerDown={(event) => {
                            if (event.button !== 0) return;
                            event.currentTarget.setPointerCapture(
                                event.pointerId,
                            );
                            if (!pointers.current.size)
                                gesture.current.moved = false;
                            pointers.current.set(event.pointerId, {
                                x: event.clientX,
                                y: event.clientY,
                                origin: event.clientX,
                                vertical: event.clientY,
                                hit: Boolean(
                                    image.current?.contains(
                                        event.target as Node,
                                    ),
                                ),
                            });
                            if (pointers.current.size === 2) {
                                gesture.current.pinch = distance();
                                gesture.current.moved = true;
                            }
                        }}
                        onPointerMove={(event) => {
                            const point = pointers.current.get(event.pointerId);
                            if (!point) return;

                            const dx = event.clientX - point.x;
                            const dy = event.clientY - point.y;
                            point.x = event.clientX;
                            point.y = event.clientY;

                            if (pointers.current.size === 2) {
                                const d = distance();
                                if (gesture.current.pinch) {
                                    zoom(
                                        (view.current.scale * d) /
                                            gesture.current.pinch,
                                    );
                                }
                                gesture.current.pinch = d;
                                return;
                            }

                            if (
                                Math.abs(point.x - point.origin) +
                                    Math.abs(point.y - point.vertical) >
                                6
                            ) {
                                gesture.current.moved = true;
                            }

                            if (
                                view.current.scale > 1 &&
                                gesture.current.moved
                            ) {
                                view.current.x += dx;
                                view.current.y += dy;
                                zoom(view.current.scale);
                            }
                        }}
                        onPointerCancel={() => pointers.current.clear()}
                        onPointerUp={(event) => {
                            const point = pointers.current.get(event.pointerId);
                            if (!point) return;

                            pointers.current.delete(event.pointerId);
                            if (
                                pointers.current.size ||
                                gesture.current.pinch
                            ) {
                                if (!pointers.current.size)
                                    gesture.current.pinch = 0;
                                return;
                            }

                            const dx = event.clientX - point.origin;
                            if (gesture.current.moved) {
                                if (
                                    view.current.scale === 1 &&
                                    Math.abs(dx) > 45
                                ) {
                                    change(index + (dx < 0 ? 1 : -1));
                                }
                                return;
                            }

                            if (!point.hit) onClose();
                            else
                                focusZoom(
                                    view.current.scale === 1 ? 2 : 1,
                                    event,
                                );
                        }}
                    >
                        <button
                            type="button"
                            id="zoomPhoto"
                            ref={image}
                            aria-label="Ubah perbesaran foto"
                            style={
                                {
                                    transform: `translate(${x}px,${y}px) scale(${scale})`,
                                    cursor: scale > 1 ? 'zoom-out' : 'zoom-in',
                                    ...(currentRatio
                                        ? { '--ratio': String(currentRatio) }
                                        : {}),
                                } as CSSProperties
                            }
                            onClick={(event) => {
                                // Klik dari keyboard (detail 0); klik tetikus ditangani pointerup.
                                if (event.detail === 0)
                                    zoom(scale === 1 ? 2 : 1);
                            }}
                        >
                            <ImagePhoto
                                key={currentSrc ?? `kosong-${index}`}
                                src={currentSrc}
                                alt=""
                                eager
                                imgRef={(el) => {
                                    if (el?.complete)
                                        recordRatio(currentSrc, el);
                                }}
                                onLoad={(event) =>
                                    recordRatio(currentSrc, event.currentTarget)
                                }
                            />
                        </button>
                    </div>
                    <div className="film">
                        <button
                            type="button"
                            aria-label="Foto sebelumnya"
                            onClick={() => change(index - 1)}
                        >
                            <Icon name="ArrowLeft" />
                        </button>
                        {photos.map((src, i) => (
                            <button
                                type="button"
                                className="frame"
                                key={`${src ?? 'kosong'}-${i}`}
                                aria-label={`Foto ${i + 1}`}
                                aria-pressed={index === i}
                                onClick={() => change(i)}
                            >
                                <ImagePhoto src={src} alt="" />
                            </button>
                        ))}
                        <button
                            type="button"
                            aria-label="Foto berikutnya"
                            onClick={() => change(index + 1)}
                        >
                            <Icon name="ArrowRight" />
                        </button>
                    </div>
                </>
            )}
        </dialog>
    );
}
