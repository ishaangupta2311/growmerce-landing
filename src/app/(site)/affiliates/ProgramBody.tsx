import Link from "next/link";
import type { CSSProperties } from "react";

import { HOLD_DAYS } from "@/lib/affiliate/commission";
import { optionalAdmin } from "@/lib/admin/session";
import { optionalPartner } from "@/lib/affiliate/session";
import OnboardingVideo from "@/components/affiliate/OnboardingVideo";
import r from "@/components/affiliate/reel/reel.module.css";
import { TUTORIAL_ANCHOR } from "@/lib/email/welcome-email";

import { ArrowIcon } from "../_components/icons";
import { serif } from "../_components/fonts";
import { PLUSH, Slate } from "../_tools/bits";
import Play from "../_tools/Play";
import t from "../_tools/tools.module.css";
import c from "./program.module.css";

/* The headline and the line under it are the user's (2026-12-09): the
   programme is a partnership with agencies and creators. Every other word is
   the programme page's own, cut down: the two cards by the
   plush are lines from the steps and the terms (no rates or commission terms
   on the public page: a partner sees their own in the dashboard), the four
   steps and the five terms are whole. */
const STEPS = [
  ["Apply", "Tell us who you are and how you reach merchants. We read every application by hand."],
  ["Get your code", "One short code, yours. It is in your dashboard the moment you are set up."],
  [
    "It gets entered",
    "The merchant types it into Growsearch when they install it. That is the whole attribution: no cookies, no expiry window.",
  ],
  [
    "You get paid",
    `Commission appears the day the store pays us, clears ${HOLD_DAYS} days later, and is paid out from your dashboard.`,
  ],
] as const;

const TERMS = [
  [
    "A store is yours while it stays subscribed.",
    "If it cancels, or the merchant enters another partner's code, your commission on it stops from that point. Everything it earned you before then stays yours.",
  ],
  [
    "Not on your own stores.",
    "A code is for clients you bring. Entering it on a store you own or control earns nothing.",
  ],
  [
    `Commission clears after ${HOLD_DAYS} days.`,
    "That is the window in which a payment can still be refunded. We would rather wait than ask for money back.",
  ],
  [
    "Refunds reverse the commission.",
    "Visibly, on the row it came from, never by quietly shrinking your balance. Anything already paid out to you stays paid out.",
  ],
  [
    "You are paid in your currency.",
    "Commission is recorded in whatever the store was charged. You tell us where to send it and in what.",
  ],
] as const;

/**
 * The affiliate programme, in the reel's daylight: the plush holding its
 * cash, with two cards either side of it (one code, paid in your currency), how it works, the film of a
 * client being set up, and the terms.
 *
 * It reads the session cookie, so the page that renders it is dynamic: a
 * signed-in partner is offered their dashboard, a teammate the admin, and
 * everyone else the way to apply.
 */
export default async function ProgramBody() {
  const [admin, session] = await Promise.all([optionalAdmin(), optionalPartner()]);

  return (
    <div className={`${serif.variable} ${t.page} ${r.af}`}>
      <Play className={c.hero}>
        <div className={`${t.wrap} ${c.heroIn}`}>
          <div className={c.heroCopy}>
            <Slate>Growmerce affiliates</Slate>
            <h1 className={`${t.h1} ${r.h}`}>
              Bring Growmerce to your <em>clients</em>
            </h1>
            <p className={c.lede}>For web-dev agencies that build and market Shopify stores, and creators who make content for them.</p>
            <div className={`${t.ctas} ${c.ctas}`}>
              {admin ? (
                <Link href="/admin" className={r.btn}>
                  Open the admin
                  <ArrowIcon />
                </Link>
              ) : session ? (
                <Link href="/affiliates/dashboard" className={r.btn}>
                  Open my dashboard
                  <ArrowIcon />
                </Link>
              ) : (
                <>
                  <Link href="/affiliates/signup" className={r.btn}>
                    Apply to join
                    <ArrowIcon />
                  </Link>
                  <Link href="/affiliates/login" className={r.btnGhost}>
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className={c.art}>
            <span className={c.sun} aria-hidden />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.plush} src={`${PLUSH}/p-cash.webp`} alt="" width={900} height={900} />
            <article className={`${c.rate} ${c.rateA}`}>
              <h2 className={c.rateK}>Get your code</h2>
              <p className={c.rateLine}>
                <span className={c.rateN}>One code</span> No cookies, no expiry window.
              </p>
            </article>
            <article className={`${c.rate} ${c.rateB}`}>
              <h2 className={c.rateK}>You get paid</h2>
              <p className={c.rateLine}>
                <span className={c.rateN}>In your currency</span> You tell us where to send it.
              </p>
            </article>
          </div>
        </div>
      </Play>

      <Play className={c.how}>
        <div className={t.wrap}>
          <h2 className={t.slate}>How it works</h2>
          <ol className={c.rows}>
            {STEPS.map(([step, body], i) => (
              <li key={step} className={c.row} style={{ "--k": i } as CSSProperties}>
                <span className={c.rowN} aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className={c.rowName}>{step}</h3>
                <p className={c.rowSmall}>{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Play>

      <Play className={c.film}>
        <div className={`${t.wrap} ${c.filmIn}`}>
          <div className={c.filmCopy}>
            <h3 id={TUTORIAL_ANCHOR} className={`${t.h2} ${r.h} ${c.filmH}`}>
              Watch a client being <em>set up</em>
            </h3>
            <p className={c.filmLine}>The whole thing in a minute and a half, no sound.</p>
          </div>
          <div className={c.screen}>
            <OnboardingVideo />
          </div>
        </div>
      </Play>

      <Play className={c.print}>
        <div className={`${t.wrap} ${c.printIn}`}>
          <h2 className={`${t.h2} ${r.h} ${c.printH}`}>
            The small print, in <em>plain words</em>
          </h2>
          <div className={c.terms}>
            {TERMS.map(([term, detail]) => (
              <details key={term} className={c.term}>
                <summary>
                  {term}
                  <i aria-hidden />
                </summary>
                <p>{detail}</p>
              </details>
            ))}
          </div>
        </div>
      </Play>

      {!session && !admin && (
        <Play className={`${t.end} ${c.end}`}>
          <div className={`${t.wrap} ${t.endIn}`}>
            <h2 className={`${t.h2} ${r.h}`}>
              Two minutes, and a person <em>reads</em> it.
            </h2>
            <div className={t.ctas}>
              <Link href="/affiliates/signup" className={r.btn}>
                Apply to join
                <ArrowIcon />
              </Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={c.endPlush} src={`${PLUSH}/p-wave.webp`} alt="" loading="lazy" width={900} height={900} />
          </div>
        </Play>
      )}
    </div>
  );
}
