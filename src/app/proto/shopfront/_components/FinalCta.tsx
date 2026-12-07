"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import Reveal from "./Reveal";
import { Bag } from "./icons";
import { href } from "./nav";

/** S11. A single input: the store URL. */
export default function FinalCta({ title = "See Growsearch on your own store.", body = "Type your store URL. We draw the bar on your storefront in about twenty seconds." }: { title?: string; body?: string }) {
  const router = useRouter();
  const id = useId();
  const [store, setStore] = useState("");
  const go = (e: FormEvent) => {
    e.preventDefault();
    const v = store.trim();
    router.push(v ? `${href.try}?store=${encodeURIComponent(v)}` : href.try);
  };
  return (
    <section className="deep border-t border-(--line)">
      <div className="wrap section">
        <Reveal className="mx-auto max-w-[720px] text-center">
          <h2 className="h2">{title}</h2>
          <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">{body}</p>
          <form onSubmit={go} className="relative mx-auto mt-9 max-w-[560px]">
            <label htmlFor={id} className="sr-only">
              Your store URL
            </label>
            <input
              id={id}
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder="yourstore.com"
              autoComplete="url"
              inputMode="url"
              className="input h-14 rounded-full pr-[128px] pl-6 text-[16px]"
            />
            <button type="submit" className="btn btn-primary absolute top-1.5 right-1.5 h-11 rounded-full px-5">
              Show me
            </button>
          </form>
          <p className="mt-5 text-[14px] text-(--ink-3)">or</p>
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-3 bg-(--surface)">
            <Bag /> Install on Shopify
          </a>
        </Reveal>
      </div>
    </section>
  );
}
