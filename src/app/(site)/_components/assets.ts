/**
 * Rendered imagery for Ember (GPT 6.1 Sol, public/r2/ember/, see MANIFEST.md).
 *
 * Every image is referenced from here and nowhere else. `has` says whether
 * the file has arrived; while it is false the component draws its CSS
 * stand-in. Phone shots carry their measured screen corners (fractions of
 * width and height, TL TR BR BL) copied from the <ID>.json sidecars.
 */

/** Screen corners as fractions of the image (TL, TR, BR, BL), see round2.md §0.6. */
export type Corners = [[number, number], [number, number], [number, number], [number, number]];

export const IMG = {
  /** Poster gradient with grain (fallback, OG). 1122×1402. */
  posterGradient: { src: "/r2/ember/E-01.webp", has: true, w: 1122, h: 1402 },
  /** Sol's generic sculpture render (E-02), only a stand-in until the real G below arrived. 1254², alpha. */
  sculpture: { src: "/r2/ember/E-02.webp", has: true, w: 1254, h: 1254 },
  /** The real ceramic G, its printed ribbon and contact shadow, rendered from the scene by Astra. Mobile hero, the scene's loading frame, the CTA band. 1600², alpha. */
  heroPoster: { src: "/r2/ember/E-hero-poster.webp", has: true, w: 1600, h: 1600 },
  /** Hand + iPhone in silhouette (Growsearch hero), cut out of E-03 with alpha so it sits on the poster. 1122×1402. Corners from E-03.json. */
  handPhone: {
    src: "/r2/ember/E-03-cut.webp",
    has: true,
    w: 1122,
    h: 1402,
    corners: [
      [0.358694, 0.152025],
      [0.647907, 0.151812],
      [0.670081, 0.652775],
      [0.368903, 0.655303],
    ] as Corners,
    screen: "#fde7cf",
  },
  /** Ceramic tool icons: the Growsearch logo (magnifier in a vermilion fedora), speech bubble, waveform, bar chart. 384², alpha (from the 1254² renders E-04*.webp; shown at 128px at most). */
  icons: { has: true, search: "/r2/ember/E-04gs-384.webp", assistant: "/r2/ember/E-04b-384.webp", voice: "/r2/ember/E-04c-384.webp", analytics: "/r2/ember/E-04d-384.webp" },
  /** Shopkeeper's hands wrapping a parcel (About). 1536×1024. */
  hands: { src: "/r2/ember/E-05.webp", has: true, w: 1536, h: 1024 },
  /** Seamless paper grain tile. 1254². */
  grain: { src: "/r2/ember/E-06.webp", has: true },
  /** Phone front frame with a blank cream screen (Statement section). 887×1774, alpha. Corners from E-08.json. */
  phoneFrame: {
    src: "/r2/ember/E-08.webp",
    has: true,
    w: 887,
    h: 1774,
    corners: [
      [0.109357, 0.02993],
      [0.889551, 0.029842],
      [0.889531, 0.967272],
      [0.109357, 0.967307],
    ] as Corners,
    screen: "#fce9d4",
  },
  /** Amber light leak for screen-blend overlays. 1672×941. */
  lightLeak: { src: "/r2/ember/E-09.webp", has: true, w: 1672, h: 941 },
} as const;

/** The sculpture wherever it is an image rather than the live scene: the real G once rendered, E-02 until then. */
export const SCULPT_IMG = IMG.heroPoster.has ? IMG.heroPoster : IMG.sculpture;
