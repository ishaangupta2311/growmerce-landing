import { notFound } from "next/navigation";

/* Any address under /proto/ember/reel that no page answers lands here and is
   handed to the reel's own 404 (../not-found.tsx). */
export default function Missing() {
  notFound();
}
