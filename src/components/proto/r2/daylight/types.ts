export type SilkProps = {
  className?: string;
  /** Increment on each typed character, including the page's typewriter. */
  pulse?: number;
  /** Increment when results arrive. Sweeps toward violet, then settles. */
  flush?: number;
  /** The phone screen's location on the silk, normalized left→right, bottom→top. */
  origin?: [number, number];
  scrollProgress?: { current: number };
  amplitude?: number;
  poster?: string;
  reducedMotion?: boolean;
  onReady?: () => void;
};
