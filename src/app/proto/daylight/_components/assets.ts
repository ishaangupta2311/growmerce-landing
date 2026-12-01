import type { Corners } from "./homography";

/**
 * Sol's rendered imagery (round2.md §2.5), one entry per asset. `ready` flips
 * when the file exists in public/r2/daylight; until then the components draw
 * their CSS stand-ins. Phone corners are Sol's measured sidecars
 * (public/r2/daylight/<ID>.json, 2026-10-25). The generated phones are not
 * exactly 19.5:9, so each carries the native size its screen is drawn at,
 * which keeps the projected UI undistorted.
 */

export type PhoneAsset = {
  src: string;
  width: number;
  height: number;
  corners: Corners;
  /** The DOM screen's size before projection; aspect matches the measured glass. */
  screen: [number, number];
  ready: boolean;
  alt: string;
};

export type Still = { src: string; width: number; height: number; ready: boolean; alt: string };

export const D01: Still = { src: "/r2/daylight/D-01.webp", width: 1774, height: 887, ready: true, alt: "" };

export const D02: PhoneAsset = {
  src: "/r2/daylight/D-02.webp",
  width: 1122,
  height: 1402,
  corners: [
    [0.295372, 0.066666],
    [0.611038, 0.047516],
    [0.783309, 0.661493],
    [0.456839, 0.699711],
  ],
  screen: [390, 994],
  ready: true,
  alt: "A hand holding a phone running Growsearch",
};

export const D03: PhoneAsset = {
  src: "/r2/daylight/D-03.webp",
  width: 1122,
  height: 1402,
  corners: [
    [0.213969, 0.099664],
    [0.565033, 0.061683],
    [0.616585, 0.736848],
    [0.261018, 0.754128],
  ],
  screen: [390, 900],
  ready: true,
  alt: "A hand holding a phone with the message sent",
};

export const D04: Still = { src: "/r2/daylight/D-04.webp", width: 1672, height: 941, ready: true, alt: "A person holding two paper shopping bags, eyes closed, lit violet from the left and orange from the right" };

/** Glass tool icons, in the lineup's order: Growsearch, Assistant, Analytics, Voice. */
export const D05: { src: string; ready: boolean }[] = [
  { src: "/r2/daylight/D-05a.webp", ready: true },
  { src: "/r2/daylight/D-05b.webp", ready: true },
  { src: "/r2/daylight/D-05d.webp", ready: true },
  { src: "/r2/daylight/D-05c.webp", ready: true },
];

export const D06: Still = { src: "/r2/daylight/D-06.webp", width: 1254, height: 1254, ready: true, alt: "" };

export const D07: Still = { src: "/r2/daylight/D-07.webp", width: 1254, height: 1254, ready: true, alt: "" };

export const D08: PhoneAsset = {
  src: "/r2/daylight/D-08.webp",
  width: 887,
  height: 1774,
  corners: [
    [0.105975, 0.052009],
    [0.890643, 0.051952],
    [0.890643, 0.945845],
    [0.105975, 0.945845],
  ],
  screen: [390, 889],
  ready: true,
  alt: "",
};

export const D09: Still = { src: "/r2/daylight/D-09.webp", width: 1536, height: 1024, ready: true, alt: "Five folded linen shirts on a white surface" };
