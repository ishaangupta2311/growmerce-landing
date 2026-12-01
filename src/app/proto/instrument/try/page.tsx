import type { Metadata } from "next";
import { Suspense } from "react";
import TryForm from "../_components/TryForm";

export const metadata: Metadata = { title: "See it on your store" };

const NEXT = [
  { n: "01", t: "We read your public storefront", b: "Colours, type, corner radius and a few of your products, all from the page a shopper already sees." },
  { n: "02", t: "We photograph your search as it is today", b: "We open your own search box and take a picture of it. Nothing typed, nothing submitted, nothing changed." },
  { n: "03", t: "Then we draw Growsearch on the same page", b: "Your palette, your products, answering a whole sentence. Flip between the two and see the difference." },
];

export default function TryPage() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="dotgrid pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_70%_30%,black,transparent)]" />
      <div className="relative mx-auto grid max-w-[1320px] gap-14 px-5 pt-16 pb-28 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-20 lg:pt-24">
        <div>
          <p className="label rise text-(--signal)">Try it free</p>
          <h1 className="h1 rise mt-6 max-w-[14ch]" style={{ animationDelay: "70ms" }}>
            See Growsearch on your own store.
          </h1>
          <p className="rise mt-6 max-w-[50ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
            Give us your store&apos;s address and we&apos;ll draw Growsearch on your storefront, in your colours, with your
            products, in about twenty seconds. No install, no card.
          </p>
          <ol className="mt-12 border-t border-(--hair)">
            {NEXT.map((s, i) => (
              <li key={s.n} className="rise grid grid-cols-[48px_1fr] gap-3 border-b border-(--hair) py-5" style={{ animationDelay: `${230 + i * 70}ms` }}>
                <span className="mono text-[13px] text-(--signal)">{s.n}</span>
                <div>
                  <p className="text-[17px] font-medium">{s.t}</p>
                  <p className="mt-1.5 text-[15px] leading-[1.55] text-(--text-2)">{s.b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rise lg:pt-10" style={{ animationDelay: "200ms" }}>
          <Suspense fallback={<div className="h-[420px] rounded-[16px] border border-(--border) bg-(--surface)" />}>
            <TryForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
