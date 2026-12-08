import Link from "next/link";
import type { ArticleCard } from "@/lib/blog/types";
import { ArrowIcon } from "../../_components/icons";
import Cover from "./Cover";
import c from "./blog.module.css";

/**
 * One post on a card: its cover, its title and who wrote it. The title is the
 * card's only link and covers all of it. `lead` is the big card that opens
 * the listing, the one card with room for the post's opening lines.
 *
 * No published date: posts here are meant to read as current, and a date on
 * the card is the first thing that makes one look stale. The date is still in
 * the page's structured data for search engines.
 */
export default function PostCard({
  post,
  lead = false,
  first = false,
  as: Heading = "h2",
}: {
  post: ArticleCard;
  lead?: boolean;
  /** Above the fold: its cover loads at once. */
  first?: boolean;
  as?: "h2" | "h3";
}) {
  return (
    <article className={c.card} data-lead={lead ? "" : undefined}>
      <div className={c.cover}>
        {post.featuredImage ? (
          <Cover
            src={post.featuredImage}
            sizes={lead ? "(min-width: 1000px) 60vw, 100vw" : "(min-width: 1000px) 30vw, (min-width: 640px) 46vw, 100vw"}
            first={first}
          />
        ) : (
          <span className={c.blank} aria-hidden />
        )}
      </div>
      <div className={c.cardText}>
        {post.categoryName && <p className={c.cardK}>{post.categoryName}</p>}
        <Heading className={c.cardH}>
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </Heading>
        {lead && post.excerpt && <p className={c.cardLine}>{post.excerpt}</p>}
        <p className={c.cardFoot}>
          <span className={c.by}>{post.authorName}</span>
          <span className={c.go} aria-hidden>
            <ArrowIcon />
          </span>
        </p>
      </div>
    </article>
  );
}
