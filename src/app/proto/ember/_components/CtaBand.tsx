import { SCULPT_IMG } from "../../../(site)/_components/assets";
import Reveal from "./Reveal";
import { InstallPill, TextLink } from "../../../(site)/_components/ui";
import s from "../../../(site)/_components/ember.module.css";

/** The poster gradient flipped, the sculpture small at the right. */
export default function CtaBand({ title = "Start with Growsearch.", line = "14 days free. No card.", secondary }: { title?: string; line?: string; secondary?: { label: string; href: string } }) {
  return (
    <section className={`${s.posterFlip} ${s.cta}`} data-em-tone="poster">
      <div className={`${s.wrap} ${s.ctaIn}`}>
        <Reveal>
          <h2 className={s.ctaH}>{title}</h2>
          <p className={s.ctaLine}>{line}</p>
          <div className={s.ctaRow}>
            <InstallPill />
            {secondary ? <TextLink href={secondary.href}>{secondary.label}</TextLink> : null}
          </div>
        </Reveal>
        <div className={s.ctaSculpt} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SCULPT_IMG.src} alt="" className={s.ctaImg} loading="lazy" width={SCULPT_IMG.w} height={SCULPT_IMG.h} />
        </div>
      </div>
    </section>
  );
}
