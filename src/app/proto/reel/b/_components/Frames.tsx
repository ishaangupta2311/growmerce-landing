import Link from "next/link";
import type { ReactNode } from "react";
import { search } from "@/components/proto/search-engine";
import { ArrowIcon, SearchIcon } from "@/app/(site)/_components/icons";
import { InstallPill } from "@/app/(site)/_components/ui";
import Mascot3D from "@/app/(site)/_tools/Mascot3D";
import { END, PLUSH, SCENES, SEARCH } from "./copy";
import b from "../b.module.css";

/* The plush is a photograph of a soft toy: plain <img>, never stretched. */
export function Plush({ name, size = 900, className = "", alt = "", eager = false }: { name: string; size?: number; className?: string; alt?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={PLUSH(name)} alt={alt} width={size} height={size} className={className} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />;
}

export function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4" />
    </svg>
  );
}

/** The one link a tool frame carries. */
export function Go({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={b.go}>
      {children}
      <ArrowIcon />
    </Link>
  );
}

/**
 * Frame 1, the title card: the company in one sentence, the plush in a low
 * sun, and one floating glimpse of each tool. The search glimpse is a real
 * engine answer.
 */
export function TitleFrame() {
  const o = search(SEARCH.queries[0]);
  const fix = o.chips.find((c) => c.kind === "fix");
  return (
    <div className={b.title}>
      <div className={b.titleCopy}>
        <h1 className={b.h1}>
          We make AI that <em>sells</em> for your store.
        </h1>
        <a href="#sc-agent" className={b.cue}>
          Five frames <span aria-hidden>↓</span>
        </a>
      </div>
      <div className={b.titleArt}>
        <i className={b.sun} aria-hidden />
        {/* MASCOT-3D SLOT, filled: the real-time plush is the hero here, in the .titleMascot box on .sun.
            It waves when it arrives; the waving photo holds the place until then. The page's one WebGL canvas. */}
        <Mascot3D className={b.titleMascot} still={PLUSH("p-wave")} alt="The Growmerce Agent mascot, a small white plush shop with a headset, waving" greet expression="happy" eager />
        <a href="#sc-agent" className={`${b.vp} ${b.glimpseA}`} aria-label="Growmerce Agent, frame 2">
          <span className={b.vpFace}>
            <i className={b.face} />
          </span>
          <span className={b.vpTxt}>
            <b>Shop assistant</b>
            Tap to talk
          </span>
          <span className={b.vpMic}>
            <MicIcon />
          </span>
        </a>
        <a href="#sc-search" className={`${b.glass} ${b.glimpseB}`} aria-label="Growsearch, frame 3">
          <span className={b.miniBar}>
            <SearchIcon />
            {o.query}
          </span>
          <span className={b.miniRead}>
            {fix ? <b>{fix.label}</b> : null}
            {o.products.length} found
          </span>
        </a>
      </div>
    </div>
  );
}

/** Under the title card: the rest of the board as a contact sheet. */
export function Sheet() {
  return (
    <ol className={b.sheet}>
      {SCENES.slice(1).map((sc, i) => (
        <li key={sc.key}>
          <a href={`#sc-${sc.key}`} className={b.thumb} data-k={sc.key}>
            <span className={b.thumbBox} aria-hidden>
              {sc.key === "search" ? (
                <i className={b.thumbBar}>
                  <SearchIcon />
                </i>
              ) : null}
            </span>
            <span className={b.thumbTxt}>
              <b>0{i + 2}</b>
              {sc.name}
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Frame 4: nothing drawn yet. The plush is looking at it too. */
export function BlankFrame() {
  return (
    <div className={b.blank}>
      <svg className={b.blankX} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0 100 100M100 0 0 100" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className={b.blankNote} aria-hidden>
        Scene 04 · to be drawn
      </p>
      <Plush name="p-back" className={b.blankMascot} alt="The mascot seen from behind, looking at the empty frame" />
    </div>
  );
}

/** Frame 5, the end card: who we are, where it runs, one button. */
export function EndFrame() {
  return (
    <div className={b.end}>
      <div className={b.endCopy}>
        <h2 className={b.endH}>Your store is the next scene.</h2>
        <p className={b.endLine}>{END.line}</p>
        <div className={b.endCta}>
          <InstallPill tone="ink" label="Find us on Shopify" />
        </div>
        <ul className={b.platforms}>
          {END.platforms.map((p) => (
            <li key={p.name} data-when={p.when}>
              <b>{p.name}</b>
              {p.when}
            </li>
          ))}
        </ul>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PLUSH("close/closeup-happy")} alt="The mascot smiling, close up" width={720} height={1280} className={b.endMascot} loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}
