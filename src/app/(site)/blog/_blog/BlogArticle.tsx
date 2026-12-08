import Link from "next/link";
import { readingTime } from "@/lib/blog/format";
import { htmlToText } from "@/lib/blog/sanitize";
import type { ArticleCard, ArticleData } from "@/lib/blog/types";
import { serif } from "../../_components/fonts";
import { PillLink, Slate } from "../../_tools/bits";
import Play from "../../_tools/Play";
import t from "../../_tools/tools.module.css";
import Cover from "./Cover";
import PostCard from "./PostCard";
import Sections from "./Sections";
import { prepareArticle } from "./prepare";
import c from "./blog.module.css";

/** The writer's photo, or their initials on the sun. */
function Face({ author, big = false }: { author: NonNullable<ArticleData["author"]>; big?: boolean }) {
  const initials = author.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className={c.face} data-big={big ? "" : undefined} aria-hidden>
      {author.avatarUrl ? <Cover src={author.avatarUrl} sizes={big ? "56px" : "32px"} /> : initials}
    </span>
  );
}

/**
 * The article in the reel's daylight: a title card, the cover, then one
 * column of text at a reading measure with the article's parts on a rail
 * beside it. The public post page and the admin previews both render through
 * this, inside the site's shell, so a preview is the real page.
 *
 * `article.contentHtml` has been through the sanitiser allowlist
 * (src/lib/blog/sanitize.ts) by the time it reaches here; prepare.ts then
 * gives it the structure the stylesheet styles.
 */
export default function BlogArticle({
  article,
  related = [],
  preview,
}: {
  article: ArticleData;
  related?: ArticleCard[];
  preview?: { label: string; backHref: string };
}) {
  const minutes = readingTime(htmlToText(article.contentHtml));
  const { html, sections } = prepareArticle(article.contentHtml);
  const size = article.featuredImageSize;
  /* A rail of one part is not a rail. */
  const rail = sections.length > 1;

  return (
    <div className={`${serif.variable} ${t.page}`}>
      <article className={c.post} data-em-tone="bone">
        <header className={c.head} data-cover={article.featuredImage ? "" : undefined}>
          <div className={`${c.frame} ${c.headIn}`}>
            <nav aria-label="Breadcrumb" className={`${t.slate} ${c.crumb}`}>
              <Link href="/blog">Blog</Link>
              {article.category && (
                <>
                  <i aria-hidden>/</i>
                  <span>{article.category.name}</span>
                </>
              )}
            </nav>
            <h1 className={`${t.h2} ${c.title}`}>{article.title}</h1>
            {article.excerpt && <p className={c.standfirst}>{article.excerpt}</p>}
            {/* No published date here either (see PostCard). The reading time
                stays: it tells a reader what they are committing to without
                dating the piece. */}
            <p className={c.byline}>
              {article.author && (
                <>
                  <Face author={article.author} />
                  <b>{article.author.name}</b>
                  <i aria-hidden>·</i>
                </>
              )}
              <span>{minutes}</span>
            </p>
          </div>

          {article.featuredImage && (
            <div className={c.frame}>
              {/* The frame takes the image's own shape so nothing is cropped. A pasted
                  URL has no stored size; covers are made at 2:1, so that is the guess. */}
              <div className={c.heroCover} style={{ aspectRatio: size ? `${size.width} / ${size.height}` : "2 / 1" }}>
                <Cover src={article.featuredImage} sizes="(min-width: 1210px) 1080px, 100vw" first />
              </div>
            </div>
          )}
        </header>

        <div className={`${c.frame} ${c.body}`} data-rail={rail ? "" : undefined}>
          {rail && <Sections sections={sections} />}
          <div className={c.col}>
            <div className={c.prose} dangerouslySetInnerHTML={{ __html: html }} />

            {article.tags.length > 0 && (
              <ul className={c.tags} aria-label="Tags">
                <li className={c.tagsK} aria-hidden>
                  Tags
                </li>
                {article.tags.map((tag) => (
                  <li key={tag.slug} className={c.tag}>
                    {tag.name}
                  </li>
                ))}
              </ul>
            )}

            {/* Only when there is something to add: the name is already under the title. */}
            {article.author?.bio && (
              <aside className={c.writer}>
                <Face author={article.author} big />
                <div>
                  <p className={c.writerK}>Written by</p>
                  <p className={c.writerName}>{article.author.name}</p>
                  <p className={c.writerBio}>{article.author.bio}</p>
                </div>
              </aside>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <Play className={c.more}>
          <div className={t.wrap}>
            <div className={c.moreHead}>
              <div>
                <Slate>Keep reading</Slate>
                <h2 id="more-from-the-blog" className={`${t.h2} ${c.h}`}>
                  More from the <em>blog</em>
                </h2>
              </div>
              <PillLink href="/blog">All posts</PillLink>
            </div>
            <ul className={c.grid}>
              {related.map((post, i) => (
                <li key={post.id} className={c.cell} style={{ "--k": i } as React.CSSProperties}>
                  <PostCard post={post} as="h3" />
                </li>
              ))}
            </ul>
          </div>
        </Play>
      )}

      {preview && (
        <p className={c.preview}>
          <span>
            <b>Preview</b> · {preview.label}
          </span>
          <Link href={preview.backHref}>Back to editor</Link>
        </p>
      )}
    </div>
  );
}
