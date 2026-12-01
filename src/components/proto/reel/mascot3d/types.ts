import type { Expression } from "./face";

export type { Expression };
export const ACTIONS = ["idle", "wave", "hop", "talk"] as const;
export type MascotAction = (typeof ACTIONS)[number];

export type PlushMascotProps = {
  /** The face it wears. Default "neutral". */
  expression?: Expression;
  /** "wave" and "hop" play once each time `action` or `actionKey` changes;
      "talk" keeps the mouth moving for as long as it is set. Default "idle". */
  action?: MascotAction;
  /** Change this number to play the same wave or hop again. */
  actionKey?: number;
  /** Turn a little toward the pointer. Default true. */
  lookAtPointer?: boolean;
  /** Resting turn in radians. Negative turns it to the viewer's left, which
      shows the ear-cup. Default -0.42 (the kit's three-quarter view). 0 is face on. */
  turn?: number;
  /** Size the box with this; the mascot fits itself inside. Square by default. */
  className?: string;
  /** Shown instead of the 3D toy with reduced motion or no WebGL. */
  fallbackSrc?: string;
  /** Accessible name. Pass "" when the mascot is only decoration. */
  label?: string;
  /** Called when a wave or hop finishes. */
  onActionEnd?: (action: MascotAction) => void;
  /** Called once the first 3D frame is on screen. */
  onReady?: () => void;
};
