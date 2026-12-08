import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowIcon } from "../_components/icons";
import { reelHref } from "../_components/reel";
import t from "./tools.module.css";

/** The two tool pages and their home. */
export const REEL = {
  home: reelHref.home,
  agent: reelHref.agent,
  growsearch: reelHref.growsearch,
} as const;

export const PLUSH = "/r2/reel/plush";

/** The line that opens every scene: a number, if it has one, then the scene's name. */
export function Slate({ n, children, className = "" }: { n?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <p className={`${t.slate} ${className}`}>
      {n !== undefined ? <b>{n}</b> : null}
      <span>{children}</span>
    </p>
  );
}

/** The dark pill that leads somewhere on this site, or further down the page (an href starting "#"). */
export function PillLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const inner = (
    <>
      {children}
      <ArrowIcon />
    </>
  );
  return href.startsWith("#") ? (
    <a href={href} className={`${t.cta} ${className}`}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={`${t.cta} ${className}`}>
      {inner}
    </Link>
  );
}

/**
 * The way on, at the foot of a scene: the next scene's number and name, and
 * an arrow. It shows once the scene has played to its finished frame (the
 * scene's section carries [data-done]), so the scene hands off to the next.
 */
export function Next({ to, n, children }: { to: string; n: ReactNode; children: ReactNode }) {
  return (
    <a href={`#${to}`} className={t.next}>
      <span>Next</span>
      <b>{n}</b>
      <span>{children}</span>
      <i aria-hidden>↓</i>
    </a>
  );
}

/** Words that arrive one at a time once their parent is on screen, like a live transcript. */
export function Words({ text, step = 95, lead = 0, className = "" }: { text: string; step?: number; lead?: number; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      <span className={t.sr}>{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={i} className={t.word} style={{ "--d": `${lead + i * step}ms` } as CSSProperties}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * The last strip on each tool page: the sibling tool on a card, and the way
 * back to the company.
 */
export function Sibling({ to, name, line, art }: { to: string; name: string; line: string; art: ReactNode }) {
  return (
    <div className={t.sib}>
      <Link href={to} className={t.sibCard}>
        <span className={t.sibArt}>{art}</span>
        <span className={t.sibText}>
          <span className={t.sibK}>Also from Growmerce</span>
          <span className={t.sibName}>{name}</span>
          <span className={t.sibLine}>{line}</span>
        </span>
        <span className={t.sibGo} aria-hidden>
          <ArrowIcon />
        </span>
      </Link>
    </div>
  );
}
