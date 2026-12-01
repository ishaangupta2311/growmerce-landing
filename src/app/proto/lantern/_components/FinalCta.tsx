import Link from "next/link";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import PosterBag from "./PosterBag";
import Reveal from "./Reveal";
import { ArrowIcon } from "./icons";
import { href } from "./routes";
import { PillA } from "./ui";
import s from "./home.module.css";

/* Section 5: the bag, small, over the curtain. Fourteen words. */
export default function FinalCta({ title = "Start with Growsearch.", line = "Free for 14 days." }: { title?: string; line?: string }) {
  return (
    <section className={`ln-stage ${s.cta}`} aria-labelledby="cta-title">
      <div className="ln-curtain" aria-hidden />
      <div className="ln-curtain ln-curtain-b" aria-hidden />
      <div className="ln-floor" aria-hidden />
      <div className="ln-wrap relative">
        <Reveal className={s.ctaBag}>
          <PosterBag width={230} />
        </Reveal>
        <Reveal delay={120}>
          <h2 id="cta-title" className="ln-h2">
            {title}
          </h2>
          <p className="ln-body mt-4">{line}</p>
        </Reveal>
        <Reveal className={s.ctaRow} delay={220}>
          <PillA href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer">
            Install Growsearch
            <ArrowIcon className="size-4" />
          </PillA>
          <Link href={href.try} className="ln-pill ln-pill-ghost">
            Try it on your store
          </Link>
        </Reveal>
      </div>
      <div className="ln-vignette" aria-hidden />
    </section>
  );
}
