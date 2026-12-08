import Link from "next/link";
import { HELP_TOPICS } from "@/lib/faqs";
import { ArrowIcon } from "../_components/icons";
import { serif } from "../_components/fonts";
import { reelHref, reelLink } from "../_components/reel";
import { PLUSH, Slate } from "../_tools/bits";
import t from "../_tools/tools.module.css";
import SeeDemo from "./SeeDemo";
import c from "./help.module.css";

const TOTAL = HELP_TOPICS.reduce((n, topic) => n + topic.items.length, 0);

/* The old site's pages that this one has no page for (RETIRED in
   next.config.ts): each now forwards to Growsearch, so a topic that came from
   one of them has no page of its own to point at. */
const GONE = new Set(["/growsearch/features", "/solutions", "/compare", "/fit"]);

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The help centre, in the reel's daylight. It holds no answers of its own:
 * the topics, questions and answers are src/lib/faqs.ts, word for word, and
 * the ids on the topics are the ones other pages link to (/help#start).
 *
 * Every question is a native <details>, closed, so the page is a list of
 * questions to run an eye down; nothing here needs a script to open.
 */
export default function HelpBody() {
  return (
    <div className={`${serif.variable} ${t.page} ${c.page}`}>
      <section className={c.hero} data-em-tone="bone">
        <div className={`${t.wrap} ${c.heroIn}`}>
          <div className={c.heroCopy}>
            <Slate>Help centre</Slate>
            <h1 className={`${t.h1} ${c.h}`}>
              Every answer on the site, in <em>one place</em>
            </h1>
          </div>
          <p className={c.lede}>{TOTAL} questions, gathered from across the site and grouped by what they are about.</p>
          <div className={c.heroArt} aria-hidden>
            <span className={c.sun} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.plush} src={`${PLUSH}/p-talk.webp`} alt="" width={900} height={900} />
          </div>
          {/* Jump links. Eight groups is more than a reader should have to
              scroll past to find out what is covered. */}
          <nav aria-label="Topics" className={c.chips}>
            {HELP_TOPICS.map((topic) => (
              <a key={topic.id} href={`#${topic.id}`} className={c.chip}>
                {topic.title}
                <b>{topic.items.length}</b>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className={c.topics} data-em-tone="bone">
        {HELP_TOPICS.map((topic, i) => (
          <section key={topic.id} id={topic.id} aria-labelledby={`${topic.id}-title`} className={c.topic}>
            <div className={`${t.wrap} ${c.topicIn}`}>
              <div className={c.topicHead}>
                <Slate n={two(i + 1)}>{topic.items.length} questions</Slate>
                <h2 id={`${topic.id}-title`} className={`${t.h2} ${c.topicH}`}>
                  {topic.title}
                </h2>
                <p className={c.blurb}>{topic.blurb}</p>
                {GONE.has(topic.href) ? null : (
                  <Link href={reelLink(topic.href)} className={c.more}>
                    {topic.hrefLabel}
                    <ArrowIcon />
                  </Link>
                )}
              </div>
              <div className={c.faq}>
                {topic.items.map((item) => (
                  <details key={item.q} className={c.q}>
                    <summary>
                      {item.q}
                      <i aria-hidden />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Still stuck */}
      <section className={`${t.end} ${c.end}`} data-em-tone="bone">
        <div className={`${t.wrap} ${t.endIn}`}>
          <h2 className={`${t.h2} ${c.h}`}>
            Not answered <em>here</em>?
          </h2>
          <p className={`${t.line} ${c.line}`}>Write to us with your storefront and the question. The person who builds Growsearch is the person who answers.</p>
          <div className={t.ctas}>
            <Link href={reelHref.contact} className={t.cta}>
              Contact us
              <ArrowIcon />
            </Link>
            <SeeDemo className={c.way} />
          </div>
        </div>
      </section>
    </div>
  );
}
