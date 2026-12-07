import type { Metadata } from "next";
import Link from "next/link";
import { FIT_FAQ } from "@/lib/faqs";
import FitCheck from "../_components/FitCheck";
import Faq from "../_components/Faq";
import Reveal from "../_components/Reveal";
import { href } from "../_components/nav";

export const metadata: Metadata = { title: "Is it a fit?" };

const GOOD = [
  { k: "Hundreds of products or more", b: "Enough that menus stop being the fastest way to the right thing." },
  { k: "Shoppers already search", b: "A meaningful share of sessions use the bar. Those sessions usually convert several times better." },
  { k: "Your catalogue speaks a dialect", b: "Jargon, synonyms, inconsistent titles, metafields full of the attributes people ask for." },
  { k: "You want to see the money", b: "You'd rather judge search on attributed checkouts than on a demo." },
];

const NOT = [
  { k: "Under ~100 products", b: "Two clicks from the menu reaches anything. Search rarely becomes the path." },
  { k: "Almost nobody searches", b: "We make search better; we don't make people start using it." },
  { k: "You need a chat agent for orders", b: "Returns and shipping questions want a support tool, not a search bar." },
  { k: "You're on WooCommerce", b: "Not yet. See below." },
];

export default function FitPage() {
  return (
    <>
      <section className="border-b border-(--hair)">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-5 pt-16 pb-24 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-20 lg:pt-24">
          <div>
            <p className="label rise text-(--signal)">Is it a fit?</p>
            <h1 className="h1 rise mt-6 max-w-[14ch]" style={{ animationDelay: "70ms" }}>
              Check before you install.
            </h1>
            <p className="rise mt-6 max-w-[50ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
              Two numbers decide most of it: how big your catalogue is and how many shoppers use search. Move the sliders.
              If it says wait, we mean it. We&apos;d rather lose the sale than have you cancel in month two.
            </p>
          </div>
          <div className="rise" style={{ animationDelay: "230ms" }}>
            <FitCheck />
          </div>
        </div>
      </section>

      <section className="border-b border-(--hair)">
        <div className="mx-auto grid max-w-[1320px] gap-14 px-5 py-24 sm:px-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Reveal>
              <p className="label text-(--good)">A good fit if</p>
              <h2 className="h2 mt-4">Search is a road into your store.</h2>
            </Reveal>
            <ul className="mt-8 border-t border-(--hair)">
              {GOOD.map((g, i) => (
                <Reveal as="li" key={g.k} delay={i * 60} className="grid gap-1 border-b border-(--hair) py-5">
                  <p className="text-[17px] font-medium">{g.k}</p>
                  <p className="text-[15px] leading-[1.55] text-(--text-2)">{g.b}</p>
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <Reveal>
              <p className="label text-(--muted)">Not a fit if</p>
              <h2 className="h2 mt-4">Save your money.</h2>
            </Reveal>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {NOT.map((g, i) => (
                <Reveal as="li" key={g.k} delay={i * 60} className="rounded-[12px] border border-(--border) bg-(--surface) p-5">
                  <p className="text-[16px] font-medium">{g.k}</p>
                  <p className="mt-2 text-[14.5px] leading-[1.55] text-(--text-2)">{g.b}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-b border-(--hair) bg-(--stage-2)">
        <Reveal className="mx-auto max-w-[880px] px-5 py-20 sm:px-10">
          <p className="label text-(--signal)">On WooCommerce?</p>
          <p className="h3 mt-4 text-[clamp(24px,2.6vw,32px)] leading-tight">Wait. Growsearch installs as a Shopify app today, and WooCommerce is next.</p>
          <p className="mt-4 text-[16px] leading-[1.6] text-(--text-2)">
            Leave your store with us and we&apos;ll write the day it&apos;s ready.
          </p>
          <Link href={href.contact} className="btn btn-ghost mt-6">
            Tell me when it&apos;s ready
          </Link>
        </Reveal>
      </section>

      <Faq items={FIT_FAQ} title="Still deciding?" />

      <section>
        <div className="mx-auto max-w-[880px] px-5 py-24 text-center sm:px-10">
          <h2 className="h2">Still not sure? Send us your store.</h2>
          <p className="mx-auto mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-(--text-2)">
            Tell us roughly what share of sessions use search and we&apos;ll tell you, honestly, whether it&apos;s worth it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={href.contact} className="btn btn-signal">
              Ask for a second opinion
            </Link>
            <Link href={href.try} className="btn btn-ghost">
              See it on your store
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
