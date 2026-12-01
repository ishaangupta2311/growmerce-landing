/* Sol's rendered imagery, public/r2/lantern/<ID>.webp (see MANIFEST.md
   there). Every stand-in reads these, so a re-render is one line here. */
export const ASSETS = {
  /** L-01 aurora backdrop, 1672×941. */
  aurora: "/r2/lantern/L-01.webp" as string | null,
  /** L-02 glass bag poster, 1254², transparent; the G is composited in PosterBag. */
  bag: "/r2/lantern/L-02.webp" as string | null,
  /** L-03 a–d glass tool icons, 1254², transparent. */
  icons: {
    growsearch: "/r2/lantern/L-03a.webp",
    assistant: "/r2/lantern/L-03b.webp",
    voice: "/r2/lantern/L-03c.webp",
    analytics: "/r2/lantern/L-03d.webp",
  } as Record<"growsearch" | "assistant" | "voice" | "analytics", string> | null,
  /** L-04 glass sparkle, 1254², transparent. */
  sparkle: "/r2/lantern/L-04.webp" as string | null,
  /** L-05 night high street, 1536×1024. */
  street: "/r2/lantern/L-05.webp" as string | null,
  /** L-06 hand + iPhone, 1122×1402, screen corners TL TR BR BL measured from L-06.json. */
  phone: {
    src: "/r2/lantern/L-06.webp",
    corners: [
      [0.306033, 0.122713],
      [0.619028, 0.112614],
      [0.729086, 0.696549],
      [0.415057, 0.728759],
    ],
  } as { src: string; corners: [[number, number], [number, number], [number, number], [number, number]] } | null,
  /** L-08 footer ornament, 2048×768. */
  ornament: "/r2/lantern/L-08.webp" as string | null,
  /** L-09 founder portrait (a real photograph): not supplied. */
  founder: null as string | null,
};
