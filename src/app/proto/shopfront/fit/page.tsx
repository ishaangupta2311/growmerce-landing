import type { Metadata } from "next";
import Link from "next/link";
import { FIT_FAQ } from "@/lib/faqs";
import FitCheck from "../_components/FitCheck";
import Faq from "../_components/Faq";
import Reveal from "../_components/Reveal";
import { SectionHead } from "../_components/ui";
import { Check, Dash } from "../_components/icons";
import { href } from "../_components/nav";

export const metadata: Metadata = {
  title: "Is it a fit?",
  description: "Not every store needs this. Two sliders and an honest verdict: catalogue size, how much your shoppers search, and which platforms are live.",
};

const GOOD = [
  { h: "Search already drives sales", p: "Shopify's reports show searching sessions converting several times better than browsing ones. That gap is the lever." },
  { h: "A few hundred products or more", p: "Enough that a shopper can't reach everything from the menus in two clicks, so the bar becomes the path." },
  { h: "Shoppers ask in sentences", p: "“Something warm for a rainy commute”, “gift for a coffee lover”: your zero-result report is full of intent, not SKUs." },
  { h: "You want to know what you don't stock", p: "The zero-result list is a buying list. If that excites you, you are the merchant this was built for." },
];

const BAD = [
  { h: "Under about a hundred products", p: "Menus do the job. A better bar can't make shoppers start using one." },
  { h: "Almost nobody searches", p: "If fewer than one session in twenty uses search, fix that first; this will not change it." },
  { h: "You sell one thing", p: "A single hero product doesn't need search at all. Spend the money on the product page." },
  { h: "You are not on Shopify yet", p: "Growsearch installs as a Shopify app today. WooCommerce is next on the roadmap, not here yet." },
];

export default function FitPage() {
  return (
    <>
      <section className="wrap pt-16 max-md:pt-10">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <p className="eyebrow rise text-(--green)">Is it a fit?</p>
            <h1 className="h1 rise mt-5" style={{ animationDelay: "60ms" }}>
              Not every store <em>needs</em> this.
            </h1>
            <p className="lede rise mt-5 max-w-[48ch]" style={{ animationDelay: "120ms" }}>
              Move the two sliders. The verdict is the same one we would give you on a call, and we would rather lose the
              sale than have you cancel in month two.
            </p>
          </div>
          <div className="rise-panel" style={{ animationDelay: "200ms" }}>
            <FitCheck large />
          </div>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="A good fit if" title="Four signs it will pay for itself." />
        <div className="mt-10 divide-y divide-(--line) border-y border-(--line)">
          {GOOD.map((g, i) => (
            <Reveal key={g.h} delay={i * 40} className="grid gap-3 py-6 md:grid-cols-[32px_1fr] md:gap-6">
              <Check className="text-(--green)" size={22} />
              <div>
                <h3 className="h3 text-[20px]">{g.h}</h3>
                <p className="mt-2 max-w-[640px] text-[15.5px] leading-[1.55] text-(--ink-2)">{g.p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="deep border-y border-(--line)">
        <div className="wrap section">
          <SectionHead eyebrow="Not a fit if" title="Four reasons to wait, said plainly." />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {BAD.map((b, i) => (
              <Reveal key={b.h} delay={i * 50} className="card p-6">
                <Dash className="text-(--ink-3)" size={22} />
                <h3 className="h3 mt-3 text-[20px]">{b.h}</h3>
                <p className="mt-2 text-[15.5px] leading-[1.55] text-(--ink-2)">{b.p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section-tight">
        <Reveal className="max-w-[720px]">
          <p className="eyebrow text-(--green)">On WooCommerce?</p>
          <h2 className="h2-sm mt-5">Wait.</h2>
          <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
            Growsearch installs as a Shopify app today, and that is the only honest answer for a Woo store right now.
            WooCommerce is next on the roadmap. Leave your address on the contact page and we&apos;ll write
            when it ships.
          </p>
        </Reveal>
      </section>

      <section className="border-t border-(--line)">
        <div className="wrap section">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHead eyebrow="FAQ" title="Whether it suits your store." size="h2-sm" />
            </div>
            <Reveal delay={60}>
              <Faq items={FIT_FAQ} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="deep border-t border-(--line)">
        <div className="wrap section">
          <Reveal className="mx-auto max-w-[680px] text-center">
            <h2 className="h2">Still not sure? Send us your store.</h2>
            <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
              Your storefront and roughly what share of sessions use search. We will tell you if it is not worth your money.
            </p>
            <Link href={href.contact} className="btn btn-primary mt-8">
              Send us your store
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
