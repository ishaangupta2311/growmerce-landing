import type { Metadata } from "next";
import { listLivePosts, refreshForNextPost } from "@/lib/blog/public";
import { BLOG_CARD } from "@/lib/blog/share";
import { SHARED_OPEN_GRAPH } from "@/lib/page-metadata";
import BlogIndex from "./_blog/BlogIndex";

/* Rebuilt in the background once an hour, immediately when an admin saves (see
   src/lib/blog/revalidate.ts), and when the next scheduled post is due
   (`refreshForNextPost`), so it appears without anyone pressing a button. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Practical writing on ecommerce search, conversion and running a store, from the team building Growmerce.",
  alternates: { canonical: "/blog" },
  openGraph: { ...SHARED_OPEN_GRAPH, ...BLOG_CARD, url: "/blog" },
};

export default async function BlogPage() {
  const [{ items, pageCount }] = await Promise.all([listLivePosts(1), refreshForNextPost()]);
  return <BlogIndex posts={items} page={1} pageCount={pageCount} />;
}
