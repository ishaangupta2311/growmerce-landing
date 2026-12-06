import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogIndex from "@/components/blog/BlogIndex";
import { listLivePosts } from "@/lib/blog/public";
import { reelHref } from "../../../../_components/reel";
import Live from "../../../_live/Live";

export const revalidate = 60;

/* Rendered on first visit, then cached, like the live /blog/page/[page]. */
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ page: string }> };

function parse(value: string): number | null {
  return /^\d{1,5}$/.test(value) ? Number(value) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parse((await params).page);
  return { title: page ? `Blog: page ${page}` : "Blog" };
}

export default async function ReelBlogPaged({ params }: Props) {
  const page = parse((await params).page);
  /* Page 1 is the index itself. */
  if (page === null || page < 2) notFound();

  const { items, pageCount } = await listLivePosts(page);
  if (page > pageCount) notFound();

  return (
    <Live>
      <BlogIndex posts={items} page={page} pageCount={pageCount} base={reelHref.blog} homeHref={reelHref.home} bare />
    </Live>
  );
}
