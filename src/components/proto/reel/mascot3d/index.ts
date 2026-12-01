/* Real-time 3D plush mascot.
   In a page:  const PlushMascot = dynamic(() => import("@/components/proto/reel/mascot3d"), { ssr: false }); */
export { default } from "./PlushMascot";
export { default as PlushMascot } from "./PlushMascot";
export { EXPRESSIONS } from "./face";
export { ACTIONS } from "./types";
export type { Expression, MascotAction, PlushMascotProps } from "./types";
