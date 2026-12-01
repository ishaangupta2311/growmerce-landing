import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { ArrowIcon } from "../../_components/icons";
import t from "./tools.module.css";

/** Where the two tool pages and their home live, for now. */
export const REEL = {
  home: "/proto/ember/reel/a",
  agent: "/proto/ember/reel/agent",
  growsearch: "/proto/ember/reel/growsearch",
  earlyAccess: "/proto/ember/about#contact",
} as const;

export const PLUSH = "/r2/reel/plush";

/** The clapper line that opens every scene: a number (or a rec dot), then the scene's name. */
export function Slate({ n, rec = false, children, className = "" }: { n?: ReactNode; rec?: boolean; children: ReactNode; className?: string }) {
  return (
    <p className={`${t.slate} ${className}`}>
      {rec ? <i className={t.rec} aria-hidden /> : null}
      {n !== undefined ? <b>{n}</b> : null}
      <span>{children}</span>
    </p>
  );
}

/** A status tag: "Live" has a green lamp, "Launching soon" an ember one. */
export function Status({ live = false, children }: { live?: boolean; children: ReactNode }) {
  return (
    <span className={t.status} data-live={live ? "" : undefined}>
      <i aria-hidden />
      {children}
    </span>
  );
}

/** The small way home: "Made by Growmerce". */
export function MadeBy({ className = "" }: { className?: string }) {
  return (
    <Link href={REEL.home} className={`${t.madeBy} ${className}`}>
      <GrowmerceMark className={t.madeMark} />
      Made by Growmerce
      <ArrowIcon />
    </Link>
  );
}

/** The dark pill that leads somewhere on this site (the Agent's "Get early access"). */
export function PillLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`${t.cta} ${className}`}>
      {children}
      <ArrowIcon />
    </Link>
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
export function Sibling({ to, name, status, live = false, line, art }: { to: string; name: string; status: string; live?: boolean; line: string; art: ReactNode }) {
  return (
    <div className={t.sib}>
      <Link href={to} className={t.sibCard}>
        <span className={t.sibArt}>{art}</span>
        <span className={t.sibText}>
          <span className={t.sibK}>Also from Growmerce</span>
          <span className={t.sibName}>
            {name}
            <Status live={live}>{status}</Status>
          </span>
          <span className={t.sibLine}>{line}</span>
        </span>
        <span className={t.sibGo} aria-hidden>
          <ArrowIcon />
        </span>
      </Link>
      <MadeBy />
    </div>
  );
}
