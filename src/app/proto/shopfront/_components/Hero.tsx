"use client";

import Link from "next/link";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Storefront from "./Storefront";
import { useDemoModal } from "./DemoModal";
import { Bag } from "./icons";
import { href } from "./nav";

/**
 * S1. Stacked and centred: kicker, two-line serif H1, subhead, two CTAs, a
 * mono proof line, then the storefront panel, which deliberately crosses the
 * fold so the page invites a scroll.
 */
export default function Hero() {
  const { open } = useDemoModal();
  return (
    <section className="wrap pt-16 text-center max-md:pt-10">
      <p className="eyebrow rise text-(--green)">Growsearch · AI search for Shopify stores</p>
      <h1 className="h1 rise mx-auto mt-5 max-w-[820px]" style={{ animationDelay: "60ms" }}>
        Search that understands
        <br className="max-md:hidden" /> what shoppers <em>mean</em>.
      </h1>
      <p className="lede rise mx-auto mt-5 max-w-[56ch]" style={{ animationDelay: "120ms" }}>
        Growsearch replaces your Shopify search with one that reads full sentences, offers the nearest thing when you
        don&apos;t stock it, and shows you which searches led to an add to cart. Live in minutes. No developer.
      </p>
      <div className="rise mt-8 flex justify-center gap-3 max-md:flex-col" style={{ animationDelay: "200ms" }}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          <Bag /> Install on Shopify
        </a>
        <Link href={href.try} className="btn btn-secondary">
          See it on your store
        </Link>
      </div>
      <p className="mono rise mt-4 text-[12.5px] tracking-[0.02em] text-(--ink-3)" style={{ animationDelay: "240ms" }}>
        Live on the Shopify App Store · 14-day free trial, no card · From $49/month
      </p>

      <div className="rise-panel mx-auto mt-12 max-w-[1200px] max-md:mt-9" style={{ animationDelay: "260ms" }}>
        <Storefront id="demo" mode="full" />
      </div>
      <p className="mt-5 text-[14px]">
        <button type="button" className="quiet-link cursor-pointer" onClick={() => open("hero")}>
          Want the real thing? Get the demo store password
        </button>
      </p>
    </section>
  );
}
