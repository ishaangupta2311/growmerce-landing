/* 1.5px line glyphs on a 20px grid, round joins. Ink inherits from `currentColor`. */

type P = { className?: string; size?: number; strokeWidth?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const Bag = ({ className, size = 16, strokeWidth = 1.6 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M6 7.5h12l1 13.5H5L6 7.5Z" />
    <path d="M9 7.5a3 3 0 0 1 6 0" />
  </svg>
);

export const SearchGlyph = ({ className, size = 18, strokeWidth = 2 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const Check = ({ className, size = 16, strokeWidth = 2 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const Dash = ({ className, size = 16, strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M7 12h10" />
  </svg>
);

export const ChevronDown = ({ className, size = 16, strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="m6 9.5 6 6 6-6" />
  </svg>
);

export const ArrowRight = ({ className, size = 16, strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const ArrowUpRight = ({ className, size = 14, strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

export const Menu = ({ className, size = 22, strokeWidth = 1.6 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const Close = ({ className, size = 22, strokeWidth = 1.6 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

export const Replay = ({ className, size = 16, strokeWidth = 1.8 }: P) => (
  <svg {...base(size)} strokeWidth={strokeWidth} className={className}>
    <path d="M4 12a8 8 0 1 0 2.3-5.6" />
    <path d="M4 4v5h5" />
  </svg>
);

/** The assistant's own glyph. Only ever inside the demo UI. */
export const Star = ({ className, size = 16 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10Z" />
  </svg>
);

/** The fictional store's mark: a small line-drawn leaf in sage. */
export const Leaf = ({ className, size = 16 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
    <path d="M20 4c-9 0-15 5-15 13 0 1.4.3 2.3.3 2.3S6 20 7 20c8 0 13-6 13-16Z" />
    <path d="M5.5 19.5C9 15 13 11.5 17 8.5" />
  </svg>
);

/* Pricing tiers: a beacon, a compass, a globe. 24px artboard, 1.5px. */
export const Beacon = ({ className, size = 18 }: { className?: string; size?: number }) => (
  <svg {...base(size)} strokeWidth={1.5} className={className}>
    <path d="M9 21h6M10 21l1-9h2l1 9M8.5 12h7l-1-5h-5l-1 5Z" />
    <path d="M12 3v2M5.5 6.5 7 8M18.5 6.5 17 8" />
  </svg>
);
export const Compass = ({ className, size = 18 }: { className?: string; size?: number }) => (
  <svg {...base(size)} strokeWidth={1.5} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
  </svg>
);
export const Globe = ({ className, size = 18 }: { className?: string; size?: number }) => (
  <svg {...base(size)} strokeWidth={1.5} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
  </svg>
);

/* Social, in Ink 3 wherever they sit. */
export const LinkedIn = ({ className, size = 18 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M6.5 8.5H3.6V20h2.9V8.5ZM5 3.8a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM20.4 13c0-3.3-1.8-4.8-4.1-4.8-1.8 0-2.7 1-3.2 1.7V8.5h-2.9V20h2.9v-5.7c0-1.5.3-3 2.2-3s1.9 1.8 1.9 3.1V20h2.9v-7Z" />
  </svg>
);
export const Instagram = ({ className, size = 18 }: { className?: string; size?: number }) => (
  <svg {...base(size)} strokeWidth={1.6} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="3.8" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

/**
 * The Shopify App Store badge: black, the bag in Shopify's own green, never
 * recoloured. Drawn inline so it scales crisply.
 */
export function AppStoreBadge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 232 64" width="232" height="64" className={className} role="img" aria-label="Available on the Shopify App Store">
      <rect width="232" height="64" rx="10" fill="#141311" />
      <g transform="translate(16 12) scale(0.54)">
        <path d="M29.493 2.622c.522 0 .783.262 1.305.525-3.132 1.311-6.264 4.72-7.83 12.063l-5.742 1.573c1.827-5.244 5.481-14.161 12.267-14.161Zm2.871 2.623c.522 1.573 1.044 3.409 1.044 6.293v.525l-7.569 2.098c1.566-5.507 4.176-7.867 6.525-8.916Zm6.786 4.72-3.393 1.049v-.787c0-2.36-.261-4.196-.783-5.769 1.827.524 3.393 2.884 4.176 5.507Zm16.965 4.196c0-.262-.261-.524-.522-.524-.522 0-6.003-.525-6.003-.525s-3.915-3.934-4.437-4.196c-.522-.524-1.305-.262-1.566-.262 0 0-.783.262-2.088.787-1.305-3.672-3.654-7.081-7.569-7.081h-.261C32.625.787 31.059.262 29.754.262 20.358 0 15.921 11.801 14.355 17.832c-2.088.525-4.176 1.311-6.525 2.098-2.088.524-2.088.787-2.349 2.622C5.22 23.864 0 65.297 0 65.297l41.499 7.867 22.446-4.982S56.115 14.685 56.115 14.161Z" fill="#8DB849" />
        <path d="M55.332 13.636c-.261 0-5.742-.524-5.742-.524s-3.915-3.934-4.437-4.196c-.261-.262-.261-.262-.522-.262l-3.132 64.51 22.446-4.982s-7.83-53.496-7.83-54.021c0-.262-.522-.525-.783-.525Z" fill="#5A863E" />
        <path d="M33.93 26.224l-2.871 8.391s-2.349-1.311-5.481-1.311c-4.437 0-4.698 2.885-4.698 3.671 0 3.934 10.179 5.507 10.179 14.686 0 7.343-4.437 11.801-10.701 11.801-7.569 0-11.223-4.72-11.223-4.72l2.088-6.556s3.915 3.409 7.047 3.409c2.088 0 3.132-1.835 3.132-3.146 0-5.244-8.352-5.507-8.352-13.898 0-6.818 4.959-13.636 14.877-13.636 3.654.262 6.003 1.311 6.003 1.311Z" fill="#fff" />
      </g>
      <text x="62" y="27" fill="#fff" fontFamily="var(--sans)" fontSize="11" letterSpacing="0.02em" opacity="0.8">
        Available on the
      </text>
      <text x="62" y="46" fill="#fff" fontFamily="var(--sans)" fontSize="17" fontWeight="600" letterSpacing="-0.01em">
        Shopify App Store
      </text>
    </svg>
  );
}
