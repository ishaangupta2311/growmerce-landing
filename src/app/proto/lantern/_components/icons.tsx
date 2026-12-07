/* Line icons, 24-unit grid, `currentColor`. The four tool icons are the same
   shapes the 3D scene extrudes, so the DOM twins and the scene agree. */

type P = { className?: string; strokeWidth?: number };

const base = (className?: string) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className,
});

export function LensIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
      <path d="M8.5 11a2.5 2.5 0 0 1 2.5-2.5" />
    </svg>
  );
}
export function BubbleIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
    </svg>
  );
}
export function WaveIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M4 14v-4M8 18V6M12 15V9M16 20V4M20 13v-2" />
    </svg>
  );
}
export function ChartIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M5 19V11M12 19V5M19 19v-7" />
      <path d="M3 19h18" />
    </svg>
  );
}
export const TOOL_ICON = { growsearch: LensIcon, assistant: BubbleIcon, voice: WaveIcon, analytics: ChartIcon } as const;

export function ArrowIcon({ className, strokeWidth = 2.2 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function CheckIcon({ className, strokeWidth = 2.4 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}
export function ChevronIcon({ className, strokeWidth = 1.6 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
export function CloseIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}
export function MenuIcon({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}
export function PlusIcon({ className, strokeWidth = 2 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
export function SendIcon({ className, strokeWidth = 2 }: P) {
  return (
    <svg {...base(className)} strokeWidth={strokeWidth}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

/** Four-point glass sparkle (CSS stand-in for L-04). */
export function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden>
      <path
        d="M12 1.5c.6 5.3 3.2 8.4 10.5 10.5C15.2 14.1 12.6 17.2 12 22.5c-.6-5.3-3.2-8.4-10.5-10.5C8.8 9.9 11.4 6.8 12 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Socials, 20-unit grid. */
export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden>
      <path d="M4.5 3a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2ZM3.2 7.6h2.7V17H3.2V7.6Zm4.6 0h2.6v1.3h.1c.4-.7 1.3-1.5 2.7-1.5 2.8 0 3.4 1.9 3.4 4.3V17h-2.7v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V17H7.8V7.6Z" />
    </svg>
  );
}
export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="3" y="3" width="14" height="14" rx="4" />
      <circle cx="10" cy="10" r="3.2" />
      <circle cx="14.2" cy="5.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden>
      <path d="M11.6 8.7 17 2.5h-1.3l-4.7 5.4-3.7-5.4H3l5.7 8.2L3 17.5h1.3l5-5.7 3.9 5.7H17l-5.4-8.8Zm-1.8 2-.6-.8-4.5-6.4h2l3.7 5.2.6.8 4.8 6.8h-2l-4-5.6Z" />
    </svg>
  );
}
