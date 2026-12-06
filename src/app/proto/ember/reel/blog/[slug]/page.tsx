import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import BlogArticle from "@/components/blog/BlogArticle";
import { fallbackExcerpt, getLivePost, relatedPosts } from "@/lib/blog/public";
import { SLUG_PATTERN } from "@/lib/blog/slug";
import { reelHref } from "../../../_components/reel";
import Live from "../../_live/Live";

export const revalidate = 60;

/* Rendered on first visit, then cached and revalidated, like the live /blog/[slug]. */
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

/* generateMetadata and the page share one lookup per request. */
const load = cache(async (slug: string) => (SLUG_PATTERN.test(slug) ? getLivePost(slug) : null));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await load((await params).slug);
  if (!result) return { title: "Post not found" };
  const { article } = result;
  return {
    title: article.seoTitle ? { absolute: article.seoTitle } : article.title,
    description: article.seoDescription || fallbackExcerpt(article.excerpt, article.contentHtml, 160) || undefined,
  };
}

/* The live article in the Ember shell. No structured data here: the live
   page carries it, and this copy is not indexed. */
export default async function ReelBlogPost({ params }: Props) {
  const result = await load((await params).slug);
  if (!result) notFound();

  const { article, categoryId } = result;
  const related = await relatedPosts(article.id!, categoryId);

  return (
    <Live>
      <BlogArticle article={article} related={related} base={reelHref.blog} bare />
    </Live>
  );
}
