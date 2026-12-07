export type PrismTool = "growsearch" | "assistant" | "voice";
export type FunnelValues = [number, number, number, number];
export type PrismBenchProps = {
  className?: string;
  /** Fractions, independently clamped to 0–1. Decorative proportions on the home page. */
  fills?: FunnelValues;
  /** Raw session counts: searches, products shown, adds, checkouts. Never inferred. */
  counts?: FunnelValues;
  mode?: "hero" | "analytics";
  emptySearches?: number;
  scrollProgress?: { current: number };
  onSelect?: (tool: PrismTool) => void;
  poster?: string;
  reducedMotion?: boolean;
  onReady?: () => void;
};
export const STAGES = ["Searches", "Results", "Add to cart", "Orders"];
export const TOOLS: { id: PrismTool; label: string }[] = [
  { id: "growsearch", label: "Growsearch · live" },
  { id: "assistant", label: "Assistant · soon" },
  { id: "voice", label: "Voice · soon" },
];
export const clamp = (n: number, max = 1) => Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
export function funnelFills(props: PrismBenchProps): FunnelValues {
  if (props.fills) return props.fills.map(n => clamp(n)) as FunnelValues;
  if (props.mode !== "analytics") return [0.88, 0.79, 0.65, 0.5];
  const counts = props.counts ?? [0, 0, 0, 0];
  const scale = Math.max(1, ...counts.map(n => clamp(n, Number.MAX_SAFE_INTEGER)));
  return counts.map(n => clamp(n / scale) * 0.9) as FunnelValues;
}
