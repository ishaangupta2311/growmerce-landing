import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteShell from "@/app/(site)/_components/SiteShell";
import BlogArticle from "@/app/(site)/blog/_blog/BlogArticle";
import { requireAccess } from "@/lib/admin/session";
import { loadArticleById } from "@/lib/blog/public";
import { requireSql } from "@/lib/blog/sql";

export const metadata: Metadata = { title: "Preview" };

/** The saved version of any post — draft, scheduled or live — as readers would see it. */
export default async function SavedPostPreview({ params }: PageProps<"/admin/blog/[id]/preview">) {
  await requireAccess("blog.posts");
  const { id } = await params;
  if (!/^\d{1,18}$/.test(id)) notFound();

  const result = await loadArticleById(requireSql(), id);
  if (!result) notFound();

  return (
    <SiteShell>
      <BlogArticle
        article={result.article}
        preview={{ label: "Saved version. Not visible to readers unless published.", backHref: `/admin/blog/${id}/edit` }}
      />
    </SiteShell>
  );
}
