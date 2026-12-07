export const TOOLS = [
  { id: "growsearch", label: "Growsearch", status: "live" },
  { id: "assistant", label: "Assistant", status: "soon" },
  { id: "analytics", label: "Analytics", status: "soon" },
  { id: "voice", label: "Voice", status: "soon" },
] as const;
export type Tool = (typeof TOOLS)[number]["id"];
export type SceneProps = {
  scrollProgress?: { current: number };
  onSelect?: (tool: Tool) => void;
  poster?: string;
  reducedMotion?: boolean;
  className?: string;
};
export type SceneRuntime = {
  active: boolean;
  light: boolean;
  onReady: () => void;
  onFailure: () => void;
  onDecline: () => void;
};
