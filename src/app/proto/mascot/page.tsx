import type { Metadata } from "next";
import MascotStage from "./MascotStage";

export const metadata: Metadata = {
  title: "The mascot, in 3D",
  description: "Growmerce's plush shop mascot as a live 3D toy: switch its face, make it wave, hop or talk.",
};

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/* Showcase for the real-time plush mascot. Query string, for screenshots:
   ?bg=bone|sand|orange &face=happy &do=wave &turn=0 */
export default async function MascotShowcase({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const turn = Number(one(q.turn));
  return <MascotStage backdrop={one(q.bg)} expression={one(q.face)} action={one(q.do)} turn={Number.isFinite(turn) && one(q.turn) !== undefined ? turn : undefined} />;
}
