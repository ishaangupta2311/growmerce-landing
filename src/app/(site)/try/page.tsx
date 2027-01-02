import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import { pageMetadata } from "@/lib/page-metadata";
import { PLATFORMS } from "@/components/site/PlatformStrip";
import { wooSale } from "@/lib/growsearch/woo-sale";
import TryForm, { type TryFormSkin } from "@/app/try/components/TryForm";
import { ArrowIcon } from "../_components/icons";
import { serif } from "../_components/fonts";
import { reelHref } from "../_components/reel";
import { Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import t from "../_tools/tools.module.css";
import c from "./try.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Try it free",
  description:
    "Give us your store's domain and we'll draw Growsearch on your own storefront, your colours, your products, in about twenty seconds. No install, no card.",
  path: "/try",
});

/* These describe what the job actually does, and they have to keep doing so.
   Step one used to promise "your demo store opens in a new tab", left over from
   a version of this flow that hijacked a tab on submit. That behaviour was
   removed and the promise outlived it, so the first thing the page told a
   visitor was the one thing it no longer did. The demo store is still there —
   it is a card on the preview itself, opened when someone asks for it. */
const NEXT = [
  {
    title: "We read your public storefront",
    body: "Colours, type, corner radius and a few of your products, all from the page a shopper already sees.",
  },
  {
    title: "We photograph your search as it is today",
    body: "We open your own search box and take a picture of it. Nothing typed, nothing submitted, nothing changed.",
  },
  {
    title: "Then we draw Growsearch on the same page",
    body: "Your palette, your products, answering a whole sentence. Flip between the two and see the difference.",
  },
];

/* The form is the one the old site used (fields, checks, what submitting
   does); only its dress is this page's. */
const SKIN: TryFormSkin = {
  label: c.label,
  input: c.input,
  inputOk: "",
  inputBad: c.inputBad,
  error: c.error,
  storeHint: `${c.hint} ${c.hintLine}`,
  emailHint: c.hint,
  hintHost: c.hintHost,
  link: c.link,
  second: c.second,
  submit: c.submit,
  arrow: <ArrowIcon />,
  foot: c.foot,
  footError: c.error,
  footNote: c.fine,
};

/* The free preview, in the reel's daylight: the form on a pane of warm glass
   in front of the studio's sun, then what the job does with a domain. Every
   word is the old page's. */
/* Whether WooCommerce stores can buy yet comes from the billing service,
   asked once an hour (sooner after no answer: src/lib/growsearch/woo-sale.ts). */
export const revalidate = 3600;

export default async function ReelTry() {
  const woo = (await wooSale()).state;
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.heroIn}`}>
          <div className={c.heroCopy}>
            <Slate>Free trial</Slate>
            <h1 className={`${t.h1} ${c.h}`}>
              See Growsearch on your <em>own store</em>
            </h1>
            <p className={c.lede}>
              Tell us your domain and we&rsquo;ll read your storefront the way a shopper does, then draw the search your shoppers would get, in your own colours. It takes
              about twenty seconds.
            </p>
          </div>

          <div className={c.stage}>
            <span className={c.sun} aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.mark} src="/r2/ember/E-04gs.webp" alt="" width={1254} height={1254} />
            <div className={c.card}>
              {/* TryForm reads `?store=` with useSearchParams, so it renders
                  on the client; the skeleton holds the card's height so the
                  page does not jump when it arrives. */}
              <Suspense
                fallback={
                  <div aria-hidden className={c.wait}>
                    <i />
                    <b />
                    <i />
                    <b />
                    <b />
                  </div>
                }
              >
                <TryForm privacyHref={reelHref.privacy} skin={SKIN} />
              </Suspense>
            </div>
          </div>
        </div>
      </Play>

      <Play className={c.next}>
        <div className={t.wrap}>
          <h2 className={t.slate}>What happens next</h2>
          <ol className={c.rows}>
            {NEXT.map((item, i) => (
              <li key={item.title} className={c.row} style={{ "--k": i } as CSSProperties}>
                <span className={c.rowN} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={c.rowName}>{item.title}</span>
                <span className={c.rowSmall}>{item.body}</span>
              </li>
            ))}
          </ol>
          <div className={c.foot2}>
            <p className={c.note}>The preview is a mock-up. We read your public storefront and nothing else: no app to install, no theme edit, no access to your admin.</p>
            {/* WooCommerce says in words, not only by being grey, that it is
                not for sale until its checkout opens; it is left out while
                the billing service can't say. */}
            <div className={c.on} role="group" aria-label="Available on these platforms">
              <p className={t.slate}>Available on</p>
              <ul>
                {PLATFORMS.map((p) => ({ ...p, state: p.name === "WooCommerce" ? woo : "open" })).filter((p) => p.state !== "unknown").map((p) => (
                  <li key={p.name} data-soon={p.state === "open" ? undefined : ""}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.name} width={p.w} height={p.h} loading="lazy" />
                    {p.state === "open" ? null : <span>Coming soon</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Play>
    </div>
  );
}
