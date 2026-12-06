import type { Metadata } from "next";
import BlogIndex from "@/components/blog/BlogIndex";
import { listLivePosts } from "@/lib/blog/public";
import { reelHref } from "../../_components/reel";
import Live from "../_live/Live";

/* Same cadence as the live /blog. */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical writing on ecommerce search, conversion and running a store, from the team building Growmerce.",
};

/* The live blog index in the Ember shell; its links stay inside the reel. */
export default async function ReelBlog() {
  const { items, pageCount } = await listLivePosts(1);
  return (
    <Live>
      <BlogIndex posts={items} page={1} pageCount={pageCount} base={reelHref.blog} homeHref={reelHref.home} bare />
    </Live>
  );
}
