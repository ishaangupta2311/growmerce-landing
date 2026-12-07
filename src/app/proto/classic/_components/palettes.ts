/**
 * Colour schemes for the current design (docs/redesign/round2.md §5). Each
 * maps every brand token in src/app/globals.css to a new value; the layout,
 * type and images stay as they are. "current" is the live scheme, for
 * flipping back to compare.
 */
export type Palette = {
  id: string;
  name: string;
  note: string;
  swatch: string[];
  vars: Record<string, string>;
  /* Stop-gap for PNGs with the old orange baked in, until they are re-rendered. */
  rasterFilter?: string;
};

export const CURRENT: Palette = {
  id: "current",
  name: "Current",
  note: "The live scheme, for comparison.",
  swatch: ["#ff5a1f", "#ffe4d6", "#171717"],
  vars: {},
};

const A: Palette = {
  id: "a",
  name: "Terracotta & Teal",
  note: "Earthy and grown-up: clay orange, a deep teal complement, warm stone neutrals.",
  swatch: ["#C94E2A", "#176B6A", "#F6E3D8"],
  rasterFilter: "saturate(.82) brightness(.93) hue-rotate(-3deg)",
  vars: {
    "--color-brand": "#C94E2A",
    "--color-brand-bright": "#D8582F",
    "--color-brand-text": "#C94E2A",
    "--color-on-brand": "#FFFFFF",
    "--color-coral": "#E08A6A",
    "--color-charcoal": "#1F1A17",
    "--color-ink": "#1F1A17",
    "--color-cream": "#FBF6F1",
    "--color-peach": "#F6E3D8",
    "--color-body-mute": "#4D4540",
    "--color-muted": "#7A6F67",
    "--color-line": "#EAE1DA",
    "--color-logobar": "#D9CFC6",
    "--color-panel": "#F6F1EC",
    "--color-brand-deep": "#A74123",
    "--color-brand-2": "#D36F52",
    "--color-brand-glow": "#D88066",
    "--color-brand-pale": "#E4A694",
    "--color-brand-mist": "#EEC7BC",
    "--color-apricot": "#F2C9B4",
    "--color-blush": "#E4D0C6",
    "--color-peach-deep": "#F4DBD4",
    "--color-peach-soft": "#F7E6E1",
    "--color-cream-soft": "#FCF5F3",
    "--color-cream-pale": "#FDF9F7",
    "--color-shadow-warm": "#4A2618",
    "--color-shadow-menu": "#341E16",
    "--color-tile-a": "#E2F0EE",
    "--color-tile-a-ink": "#176B6A",
    "--color-tile-b": "#E7F0E3",
    "--color-tile-b-ink": "#4F7A52",
    "--color-tile-c": "#EFE7E3",
    "--color-tile-c-ink": "#7A5A4A",
  },
};

const B: Palette = {
  id: "b",
  name: "Marigold & Plum",
  note: "Sunnier and editorial: a yellow-leaning orange, plum ink and a berry secondary. Buttons carry dark text.",
  swatch: ["#E0761F", "#7A2E5A", "#231726"],
  rasterFilter: "hue-rotate(10deg) saturate(.9)",
  vars: {
    "--color-brand": "#E0761F",
    "--color-brand-bright": "#E0761F",
    "--color-brand-text": "#B85610",
    "--color-on-brand": "#231726",
    "--color-coral": "#F0A062",
    "--color-charcoal": "#231726",
    "--color-ink": "#231726",
    "--color-cream": "#FFF8EE",
    "--color-peach": "#FFE9CF",
    "--color-body-mute": "#52414D",
    "--color-muted": "#7A6A75",
    "--color-line": "#EFE4E6",
    "--color-logobar": "#DCD0D4",
    "--color-panel": "#F8F2F4",
    "--color-brand-deep": "#BA621A",
    "--color-brand-2": "#E69049",
    "--color-brand-glow": "#E99D5E",
    "--color-brand-pale": "#EFBA8F",
    "--color-brand-mist": "#F5D4B8",
    "--color-apricot": "#FFD9A8",
    "--color-blush": "#EBD9CB",
    "--color-peach-deep": "#F9E3D2",
    "--color-peach-soft": "#FBECE0",
    "--color-cream-soft": "#FDF7F2",
    "--color-cream-pale": "#FEFAF7",
    "--color-shadow-warm": "#542C14",
    "--color-shadow-menu": "#3A1E28",
    "--color-tile-a": "#F5E6EE",
    "--color-tile-a-ink": "#7A2E5A",
    "--color-tile-b": "#EEF1E3",
    "--color-tile-b-ink": "#5F7A3A",
    "--color-tile-c": "#F3E8EC",
    "--color-tile-c-ink": "#8A3C6A",
  },
};

const C: Palette = {
  id: "c",
  name: "Vermilion & Ink",
  note: "The boldest: a red-leaning vermilion with navy-ink headings as the complement, cool neutrals.",
  swatch: ["#CF3D28", "#1E2A44", "#FBE0D6"],
  rasterFilter: "hue-rotate(-7deg) saturate(.92) brightness(.96)",
  vars: {
    "--color-brand": "#CF3D28",
    "--color-brand-bright": "#E34A31",
    "--color-brand-text": "#CF3D28",
    "--color-on-brand": "#FFFFFF",
    "--color-coral": "#F07A63",
    "--color-charcoal": "#1E2A44",
    "--color-ink": "#1E2A44",
    "--color-cream": "#FFF6F2",
    "--color-peach": "#FBE0D6",
    "--color-body-mute": "#4A4F5E",
    "--color-muted": "#6E7486",
    "--color-line": "#E9E6E6",
    "--color-logobar": "#D5D3D6",
    "--color-panel": "#F5F4F6",
    "--color-brand-deep": "#AC3321",
    "--color-brand-2": "#D86150",
    "--color-brand-glow": "#DD7465",
    "--color-brand-pale": "#E79E93",
    "--color-brand-mist": "#F0C2BB",
    "--color-apricot": "#F6C3B4",
    "--color-blush": "#E8D0CA",
    "--color-peach-deep": "#F5D8D4",
    "--color-peach-soft": "#F8E4E1",
    "--color-cream-soft": "#FCF4F2",
    "--color-cream-pale": "#FDF8F7",
    "--color-shadow-warm": "#3C1E18",
    "--color-shadow-menu": "#1E2A44",
    "--color-tile-a": "#E6EAF2",
    "--color-tile-a-ink": "#1E2A44",
    "--color-tile-b": "#E4F0EA",
    "--color-tile-b-ink": "#2B7A5E",
    "--color-tile-c": "#ECE8F2",
    "--color-tile-c-ink": "#5B4A8A",
  },
};

export const PALETTES: Palette[] = [CURRENT, A, B, C];

/* PNGs with the old orange baked into them. */
export const BAKED_RASTERS = ["hero-search-mockup", "hero-revenue-macbook", "growsearch-badge", "combines-it-all"];
