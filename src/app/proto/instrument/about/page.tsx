import type { Metadata } from "next";
import Link from "next/link";
import { ABOUT_FAQ } from "@/lib/faqs";
import Faq from "../_components/Faq";
import Reveal from "../_components/Reveal";
import { href } from "../_components/nav";

export const metadata: Metadata = { title: "About Growmerce" };

const PARTS = [
  {
    n: "01",
    k: "What Growmerce is",
    t: "An ecommerce AI studio.",
    b: "We own, build and run our tools ourselves rather than reselling somebody else's model in a new box. Each one has to live inside the store you already run, answer to your real catalogue, and report on its own revenue.",
  },
  {
    n: "02",
    k: "Why only Growsearch",
    t: "Because a half-built suite helps nobody.",
    b: "Search is where the most decided shoppers go, and where most stores lose a third of them. Growsearch has to earn its place on real stores before the second tool gets any engineering time. That's a deliberate constraint, not a stage we're embarrassed about.",
  },
  {
    n: "03",
    k: "What comes next",
    t: "Whatever the searches tell us.",
    b: "Every zero-result term and every question shoppers put to the assistant is a line in the best roadmap we could ask for. The next tool will come out of real shopper behaviour, not a brainstorm.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-24 sm:px-10 lg:pt-24">
          <p className="label rise text-(--signal)">About</p>
          <h1 className="h1 rise mt-6 max-w-[14ch]" style={{ animationDelay: "70ms" }}>
            One product, on purpose.
          </h1>
          <p className="rise mt-6 max-w-[56ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
            Growmerce is the studio. Growsearch is the search bar it builds. Founder-led, serving stores globally, and small
            enough that the person who answers your demo call is the person who wrote the code.
          </p>
        </div>
      </section>
      <section className="border-b border-(--hair)">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-10">
          {PARTS.map((p) => (
            <Reveal key={p.n} className="grid gap-6 border-b border-(--hair) py-16 last:border-b-0 lg:grid-cols-[220px_minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
              <p className="label text-(--muted)">
                <span className="text-(--signal)">{p.n}</span> {p.k}
              </p>
              <h2 className="h2 text-[clamp(26px,3vw,40px)]">{p.t}</h2>
              <p className="text-[16.5px] leading-[1.65] text-(--text-2)">{p.b}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="border-b border-(--hair) bg-(--stage-2)">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-5 py-16 sm:px-10 lg:flex-row lg:items-center">
          <p className="h3 max-w-[30ch] text-[clamp(22px,2.4vw,30px)] leading-tight">The fastest way to judge us is the bar itself.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={href.home} className="btn btn-signal">
              Try the live search
            </Link>
            <Link href={href.contact} className="btn btn-ghost">
              Talk to us
            </Link>
          </div>
        </div>
      </section>
      <Faq items={ABOUT_FAQ.filter((f) => !f.q.startsWith("How do I get in touch"))} title="About the company." />
    </>
  );
}
