import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT_FAQ } from "@/lib/faqs";
import Faq from "../_components/Faq";
import Reveal from "../_components/Reveal";
import { SectionHead } from "../_components/ui";
import { href } from "../_components/nav";

export const metadata: Metadata = {
  title: "About Growmerce",
  description: "An ecommerce AI studio with one product, on purpose. What Growmerce is, why only Growsearch, and what comes next.",
};

const SECTIONS = [
  {
    n: "01",
    h: "What Growmerce is",
    p: [
      "An ecommerce AI studio. We own, build and operate the tools ourselves rather than reselling somebody else's model wrapped in a dashboard.",
      "It is founder-led and small on purpose. The person who writes the code is the person who answers your email, which is an advantage while we are this size, and we intend to keep it as long as we can.",
    ],
  },
  {
    n: "02",
    h: "Why only Growsearch",
    p: [
      "Because a half-built suite helps nobody. Growsearch has to earn its place with real stores before the second tool gets any engineering time.",
      "That is a constraint we chose, not a stage we are embarrassed about. One product, done properly, with the analytics to prove whether it worked, is worth more than a logo row of things that half work.",
    ],
  },
  {
    n: "03",
    h: "What comes next",
    p: [
      "Whatever the searches tell us. Every zero-result term and every question put to the assistant is a shopper saying what they wanted and did not get.",
      "That is the best product roadmap we could ask for. The next tool will come out of that data, with the stores that generated it, not out of a brainstorm.",
    ],
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap pt-16 max-md:pt-10">
        <div className="max-w-[880px]">
          <p className="eyebrow rise text-(--green)">About Growmerce</p>
          <h1 className="h1 rise mt-5" style={{ animationDelay: "60ms" }}>
            An ecommerce AI studio with one product, <em>on purpose</em>.
          </h1>
          <p className="lede rise mt-5 max-w-[56ch]" style={{ animationDelay: "120ms" }}>
            Growmerce is the studio. Growsearch is the search bar it builds. This is the only page about the studio;
            everything else on the site is about the bar.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <div className="flex flex-col gap-14 md:gap-20">
          {SECTIONS.map((s) => (
            <Reveal key={s.n} className="grid gap-5 border-t border-(--line-strong) pt-8 md:grid-cols-[180px_1fr] md:gap-12">
              <p className="mono text-[40px] leading-none text-(--green)">{s.n}</p>
              <div className="max-w-[640px]">
                <h2 className="h2-sm">{s.h}</h2>
                {s.p.map((para) => (
                  <p key={para} className="mt-5 text-[17px] leading-[1.6] text-(--ink-2)">
                    {para}
                  </p>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="deep border-y border-(--line)">
        <div className="wrap section-tight">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { k: "1", v: "product, shipped and billed through Shopify" },
              { k: "$49", v: "a month to start, with no revenue share" },
              { k: "14", v: "days of trial on your own catalogue, no card" },
            ].map((n, i) => (
              <Reveal key={n.k} delay={i * 60}>
                <p className="serif text-[72px] leading-none tracking-[-0.02em]">{n.k}</p>
                <p className="mt-2 max-w-[260px] text-[15px] text-(--ink-2)">{n.v}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow="FAQ" title="About the studio." size="h2-sm" />
          </div>
          <Reveal delay={60}>
            {/* The live FAQ's contact answer points at a form this page doesn't have. */}
            <Faq items={ABOUT_FAQ.filter((f) => !f.q.startsWith("How do I get in touch"))} />
          </Reveal>
        </div>
      </section>

      <section className="deep border-t border-(--line)">
        <div className="wrap section">
          <Reveal className="mx-auto max-w-[680px] text-center">
            <h2 className="h2">Talk to the person who built it.</h2>
            <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">If it is not a fit, we will say so.</p>
            <Link href={href.contact} className="btn btn-primary mt-8">
              Contact
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
