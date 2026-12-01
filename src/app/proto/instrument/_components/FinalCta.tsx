"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { SHOPIFY_APP_LISTING, storeHost } from "@/components/proto/actions";
import { href } from "./nav";

/** The bar again, alone: point it at your own store. */
export default function FinalCta({ title = "Point it at your store." }: { title?: string }) {
  const router = useRouter();
  const [store, setStore] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const id = useId();
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="dotgrid pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_70%_at_50%_50%,black,transparent)]" />
      <div className="relative mx-auto max-w-[860px] px-5 py-28 text-center sm:px-10 lg:py-36">
        <p className="label text-(--signal)">See it on your storefront</p>
        <h2 className="h2 mt-4 text-[clamp(34px,4.6vw,60px)]">{title}</h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-[17px] leading-[1.6] text-(--text-2)">
          Type your store&apos;s address. We draw Growsearch on your own storefront, in your colours, with your products, in
          about twenty seconds. No install, no card.
        </p>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const host = storeHost(store);
            if (!host) {
              setErr("That doesn't look like a domain. Try something like yourstore.com.");
              return;
            }
            router.push(`${href.try}?store=${encodeURIComponent(host)}`);
          }}
          className="mx-auto mt-10 flex h-[72px] max-w-[640px] items-center gap-3 rounded-[12px] border border-(--border) bg-(--surface) pr-2 pl-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] focus-within:border-(--signal)/50"
        >
          <label htmlFor={id} className="sr-only">
            Your store address
          </label>
          <input
            id={id}
            value={store}
            onChange={(e) => {
              setStore(e.target.value);
              setErr(null);
            }}
            placeholder="yourstore.com"
            autoComplete="url"
            className="mono min-w-0 flex-1 bg-transparent text-[16px] text-(--text) outline-none placeholder:text-(--muted)"
          />
          <button type="submit" className="btn btn-signal h-14 px-5">
            Show me
          </button>
        </form>
        <p className="mt-3 min-h-[20px] text-[13.5px] text-(--bad)" aria-live="polite">
          {err}
        </p>
        <p className="mt-4 text-[14.5px] text-(--text-2)">
          or{" "}
          <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="link">
            install on Shopify
          </a>{" "}
          and start the 14-day trial.
        </p>
      </div>
    </section>
  );
}
