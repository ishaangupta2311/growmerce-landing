import type { Metadata } from "next";
import Link from "next/link";
import { COMPARE_FAQ } from "@/lib/faqs";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import { ArrowIcon } from "../_components/icons";
import { reelHref } from "../_components/reel";
import { PillLink, Slate } from "../_tools/bits";
import Faq from "../_tools/Faq";
import Play from "../_tools/Play";
import DemoButton from "./_components/DemoButton";
import Duel from "./_components/Duel";
import Matrix, { Key } from "./_components/Matrix";
import t from "../_tools/tools.module.css";
import c from "./compare.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Growmerce vs the alternatives",
  description:
    "Traditional search, recommendation apps and general AI plugins each solve a piece of it. Compare the capabilities that actually shape the ecommerce experience, and see the same search run through both.",
  path: "/compare",
});

/* The questions about choosing between tools. The help centre has all seven
   (lib/faqs); the other two, on setup and fit, are left to it. */
const QUESTIONS = COMPARE_FAQ.slice(0, 5);

/* Growsearch beside the other ways to do it, in the pricing page's daylight:
   one search answered twice, the table, the questions, the way in. */
export default function ComparePage() {
  return (
    <div className={`${serif.variable} ${t.page} ${c.page}`}>
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.heroIn}`}>
          <Slate>Growmerce vs traditional search</Slate>
          <h1 className={`${t.h2} ${c.h} ${c.title}`}>
            Search That Understands What Shoppers <em>Mean</em>
          </h1>
          <p className={c.lede}>One demo shop, searched two ways.</p>
          <Duel />
          <div className={`${t.ctas} ${c.ctas}`}>
            <DemoButton source="compare-hero" className={t.cta}>
              See Growsearch in Action
              <ArrowIcon />
            </DemoButton>
            <Link href={reelHref.try} className={`${t.cta} ${c.paper}`}>
              Try Growsearch Free
            </Link>
          </div>
        </div>
      </Play>

      <Play className={c.matrix}>
        <div className={t.wrap}>
          <div className={c.matrixTop}>
            <h2 id="matrix-h" className={`${t.h2} ${c.h}`}>
              How Growsearch <em>compares</em>
            </h2>
            <Key />
          </div>
          <Matrix />
          <p className={c.basis}>“Some do” and “Not usually” describe typical tools of each kind, going by their own sites. Checked 2 January 2027.</p>
        </div>
      </Play>

      <Faq
        id="questions"
        title={
          <>
            Frequently Asked <em>Questions</em>
          </>
        }
        items={QUESTIONS}
      />

      <Play className={`${t.end} ${c.end}`}>
        <div className={`${t.wrap} ${t.endIn}`}>
          <h2 className={t.h2}>Ready to see the difference?</h2>
          <div className={t.ctas}>
            <PillLink href={reelHref.try}>Try it free</PillLink>
            <DemoButton source="compare-closing" className={`${t.cta} ${c.paper}`}>
              See demo
            </DemoButton>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={c.endIcon} src="/r2/ember/E-04gs.webp" alt="" loading="lazy" width={1254} height={1254} />
        </div>
      </Play>
    </div>
  );
}
