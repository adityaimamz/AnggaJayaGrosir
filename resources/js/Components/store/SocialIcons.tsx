import type { SVGProps } from 'react';

// lucide-react v1 tidak lagi memuat ikon merek, jadi digambar sendiri.
const base: SVGProps<SVGSVGElement> = {
    width: 19,
    height: 19,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
};

export const InstagramIcon = () => (
    <svg {...base}>
        <rect width="20" height="20" x="2" y="2" rx="5" />
        <path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z" />
        <path d="M17.5 6.5h.01" />
    </svg>
);

export const FacebookIcon = () => (
    <svg {...base}>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
);

export const TiktokIcon = () => (
    <svg {...base}>
        <path d="M16 3c.3 2.2 1.8 3.8 4 4v3c-1.5 0-2.9-.5-4-1.3V15a6 6 0 1 1-6-6v3.1a3 3 0 1 0 3 2.9V3z" />
    </svg>
);
