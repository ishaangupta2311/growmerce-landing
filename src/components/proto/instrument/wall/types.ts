/**
 * The contract between prototype B's page (DOM) and its 3D product wall.
 *
 * The page owns the search engine and decides what the wall should show; the
 * wall only animates toward that state. Every change to `event.seq` is one
 * thing that happened in the search bar, and the wall plays the matching
 * sequence for it.
 */

export type WallEvent =
  /** Nothing searched yet, or the visitor cleared the bar: everything on its shelf. */
  | { seq: number; kind: "idle" }
  /** A search with matches: lift these ids (rank order, max 6) into the front row. */
  | { seq: number; kind: "results"; front: string[] }
  /**
   * The literal ask was not stocked (`asked`, e.g. "kava"): empty the front
   * row, dim the wall, pan to the next bay, then lift `front` (the nearest
   * real products) with their slabs brightening first.
   */
  | { seq: number; kind: "recover"; asked: string; front: string[] }
  /**
   * A follow-up narrowed the current front row: `dropped` ids fall out of the
   * row, survivors (`front`) re-grid. Ids in `front` not already lifted lift.
   */
  | { seq: number; kind: "filter"; front: string[]; dropped: string[] };

export type WallProps = {
  /** "hero": the 8×5 wall behind the hero copy. "bays": two 4×3 bays (the dead-end section). */
  variant: "hero" | "bays";
  event: WallEvent;
  /**
   * 0 → 1 as the section scrolls out of view (hero camera dolly). Read every
   * frame; the page writes `.current` from a scroll listener, never via state.
   */
  scrollProgress?: { current: number };
  /** The visitor pressed "Add" on a front-row card (or clicked a lifted slab). */
  onAdd?: (id: string) => void;
  /** Ids already in the demo cart, so their label shows "Added". */
  inCart?: string[];
  /** Freeze motion: no idle nudges, no parallax, springs snap. */
  reducedMotion?: boolean;
  /** Fired once the textures are loaded and the first frame is drawn (to fade the poster out). */
  onReady?: () => void;
  className?: string;
};
