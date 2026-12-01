import type { Metadata } from "next";
import { Suspense } from "react";
import TryForm from "../_components/TryForm";
import Reveal from "../_components/Reveal";

export const metadata: Metadata = {
  title: "See it on your store",
  description: "Give us your store's domain and we'll draw Growsearch on your own storefront, your colours, your products, in about twenty seconds. No install, no card.",
};

const NEXT = [
  { n: "01", title: "We read your public storefront", body: "Colours, type, corner radius and a few of your products, all from the page a shopper already sees." },
  { n: "02", title: "We photograph your search as it is today", body: "We open your own search box and take a picture of it. Nothing typed, nothing submitted, nothing changed." },
  { n: "03", title: "Then we draw Growsearch on the same page", body: "Your palette, your products, answering a whole sentence. Flip between the two and see the difference." },
];

export default function TryPage() {
  return (
    <section className="wrap pt-16 pb-24 max-md:pt-10 max-md:pb-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-20">
        <div>
          <p className="eyebrow rise text-(--green)">Try it on your store</p>
          <h1 className="h1 rise mt-5" style={{ animationDelay: "60ms" }}>
            See Growsearch on your <em>own</em> store.
          </h1>
          <p className="lede rise mt-5 max-w-[48ch]" style={{ animationDelay: "120ms" }}>
            Tell us your domain and we read your storefront the way a shopper does, then draw the search your shoppers
            would get, in your own colours.
          </p>
          <div className="rise-panel mt-9" style={{ animationDelay: "200ms" }}>
            {/* TryForm reads `?store=` on the client; the skeleton holds the card's height. */}
            <Suspense fallback={<div aria-hidden className="card h-[420px] animate-pulse" />}>
              <TryForm />
            </Suspense>
          </div>
        </div>

        <div className="lg:pt-24">
          <p className="eyebrow text-(--ink-3)">What happens next</p>
          <div className="mt-6 flex flex-col">
            {NEXT.map((s, i) => (
              <Reveal key={s.n} delay={i * 60} className="grid grid-cols-[56px_1fr] gap-4 border-t border-(--line) py-6 last:border-b">
                <p className="mono text-[28px] leading-none text-(--green)">{s.n}</p>
                <div>
                  <h2 className="h3 text-[19px]">{s.title}</h2>
                  <p className="mt-2 text-[15px] leading-[1.5] text-(--ink-2)">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
