import Link from "next/link";
import type { CSSProperties } from "react";
import type { ArticleCard } from "@/lib/blog/types";
import { serif } from "../../_components/fonts";
import { ArrowIcon } from "../../_components/icons";
import { PLUSH, REEL, Slate } from "../../_tools/bits";
import Play from "../../_tools/Play";
import t from "../../_tools/tools.module.css";
import PostCard from "./PostCard";
import c from "./blog.module.css";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The blog listing in the reel's daylight, shared by /blog and
 * /blog/page/[page]. The words are the old listing's, cut down. On the first
 * page the newest post leads, big, with its opening lines; every other card
 * is a cover and a title.
 */
export default function BlogIndex({ posts, page, pageCount }: { posts: ArticleCard[]; page: number; pageCount: number }) {
  const href = (n: number) => (n <= 1 ? "/blog" : `/blog/page/${n}`);
  /* A lead needs two cards beside it, or it would stand next to a hole. */
  const lead = page === 1 && posts.length >= 3;

  return (
    <div className={`${serif.variable} ${t.page}`}>
      <section className={c.top} data-em-tone="bone">
        <div className={`${t.wrap} ${c.topIn}`}>
          <div className={c.topCopy}>
            <Slate n={page > 1 ? `${two(page)} / ${two(pageCount)}` : undefined}>The Growmerce blog</Slate>
            <h1 className={`${t.h1} ${c.h}`}>
              Notes on search, stores and <em>selling more</em>
            </h1>
            <p className={c.lede}>Practical writing for people running ecommerce stores.</p>
          </div>
          <div className={c.topArt} aria-hidden>
            <span className={c.sun} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.plush} src={`${PLUSH}/p-talk.webp`} alt="" width={900} height={900} />
          </div>
        </div>
      </section>

      <Play className={c.list}>
        <div className={t.wrap}>
          {posts.length === 0 ? (
            <div className={c.none}>
              <h2 className={`${t.h2} ${c.noneH}`}>New posts are on the way</h2>
              <p className={c.noneLine}>Nothing is published yet. Check back soon.</p>
              <Link href={REEL.home} className={t.cta}>
                Back to home
                <ArrowIcon />
              </Link>
            </div>
          ) : (
            <ul className={c.grid} data-lead={lead ? "" : undefined}>
              {posts.map((post, i) => (
                <li key={post.id} className={c.cell} style={{ "--k": i } as CSSProperties}>
                  <PostCard post={post} lead={lead && i === 0} first={page === 1 && i < 3} />
                </li>
              ))}
            </ul>
          )}

          {pageCount > 1 && (
            <nav aria-label="Blog pages" className={c.pages}>
              {page > 1 && (
                <Link href={href(page - 1)} className={c.step} data-back="">
                  <ArrowIcon />
                  Newer
                </Link>
              )}
              <ol className={c.nums}>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                  <li key={n}>
                    <Link href={href(n)} className={c.num} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`}>
                      {two(n)}
                    </Link>
                  </li>
                ))}
              </ol>
              {page < pageCount && (
                <Link href={href(page + 1)} className={c.step}>
                  Older
                  <ArrowIcon />
                </Link>
              )}
            </nav>
          )}
        </div>
      </Play>
    </div>
  );
}
