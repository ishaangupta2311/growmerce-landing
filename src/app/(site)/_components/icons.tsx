/* Line icons for the lineup, the glass controls and the UI cards. */

import { useId } from "react";

type P = { className?: string };

export function SearchIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

export function ChatIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
    </svg>
  );
}

export function WaveIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M4 14v-4M8 18V6M12 15V9M16 20V4M20 13v-2" />
    </svg>
  );
}

export function BarsIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="M5 20V12M12 20V5M19 20v-9" />
    </svg>
  );
}

export function ArrowIcon({ className }: P) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function PlusIcon({ className }: P) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

export function CheckIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="m5 12.5 4.6 4.5L19 7.5" />
    </svg>
  );
}

export function CloseIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function ChevronIcon({ className }: P) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  );
}

/* LinkedIn's own blue. */
export function LinkedInIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="#0A66C2" aria-hidden>
      <path d="M6.5 8.5H3.6V20h2.9V8.5ZM5 4a1.7 1.7 0 1 0 0 3.4A1.7 1.7 0 0 0 5 4Zm15 9.2c0-3-1.6-4.9-4.3-4.9-1.6 0-2.7.9-3.2 1.7V8.5H9.6V20h2.9v-6.2c0-1.6.6-2.6 2-2.6 1.3 0 1.7 1 1.7 2.6V20H20v-6.8Z" />
    </svg>
  );
}

/* Drawn in Instagram's own gradient (yellow at the bottom left through
   orange and pink to purple at the top right). */
export function InstagramIcon({ className }: P) {
  const id = `ig${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke={`url(#${id})`} strokeWidth="1.8" aria-hidden>
      <defs>
        <radialGradient id={id} cx="3" cy="22" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD600" />
          <stop offset="0.3" stopColor="#FF7A00" />
          <stop offset="0.55" stopColor="#FF0069" />
          <stop offset="0.78" stopColor="#D300C5" />
          <stop offset="1" stopColor="#7638FA" />
        </radialGradient>
      </defs>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17" cy="7" r="1" fill={`url(#${id})`} stroke="none" />
    </svg>
  );
}

export function XIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.5 3h3l-7.1 8.1L21.7 21h-6.3l-4.6-6-5.3 6H2.4l7.6-8.7L2 3h6.4l4.2 5.5L17.5 3Zm-1.1 16.2h1.7L7.6 4.7H5.8l10.6 14.5Z" />
    </svg>
  );
}
