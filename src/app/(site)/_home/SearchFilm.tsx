"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { IMG } from "../_components/assets";
import { useOnScreen } from "../_components/hooks";
import { ArrowIcon, SearchIcon } from "../_components/icons";
import { CUTOUT, LINKS, SEARCH_FILM as F } from "./copy";
import { Count, Identity, Marks, Problem, Ticks, useStep } from "./steps";
import Sun from "./Sun";
import p from "./problems.module.css";

const ID = "sc-search";
const N = F.problems.length;
const LABELS = [...F.problems.map((pr, i) => `Problem ${i + 1}: ${pr.title}`), F.payoff.line.join("")];

/* Where the lens is at each problem: over the product the search should
   have found (problems 2, 3 and 5), and otherwise on a tile the overlay
   leaves clear, never the one it was on the step before, so every step of
   the scroll moves it. A spot is a tile's column and row on the shelf,
   which is ten across on a laptop and five (of the first twenty) on a phone. */
type Spot = readonly [number, number];
const FINDS = [undefined, F.typo.find, F.sentence.find, undefined, F.blog.find, undefined] as const;
const IDLE: Record<number, { laptop: Spot; phone: Spot }> = {
  0: { laptop: [1, 2], phone: [4, 3] },
  3: { laptop: [9, 2], phone: [4, 3] },
  5: { laptop: [1, 1], phone: [1, 3] },
};
const tile = (cut: string, across: number): Spot => {
  const i = (F.shelf as readonly string[]).indexOf(cut);
  return [i % across, Math.floor(i / across)];
};
const SPOTS = FINDS.map((f, i) => (f ? { laptop: tile(f.cut, 10), phone: tile(f.cut, 5) } : IDLE[i]));
/* Every step's spot, for both shelves (--lxK, --lyK; --mxK, --myK), and
   which step is on (--sx, --sy). Where an animation can be tied to the
   scroll the lens travels the whole path with it (.lens); elsewhere it goes
   to the step's spot. */
const PATH = Object.fromEntries(
  SPOTS.flatMap(({ laptop, phone }, i) => [
    [`--lx${i}`, laptop[0]],
    [`--ly${i}`, laptop[1]],
    [`--mx${i}`, phone[0]],
    [`--my${i}`, phone[1]],
  ]),
);
const lensAt = (k: number) => ({ ...PATH, "--sx": `var(--tx${k})`, "--sy": `var(--ty${k})` }) as CSSProperties;

const on = (yes: boolean) => (yes ? "" : undefined);

function Tile({ cut }: { cut: string }) {
  return (
    <span className={p.pt}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={CUTOUT(cut)} alt="" width={256} height={256} loading="lazy" decoding="async" />
    </span>
  );
}

function Bar({ q, tag, plain, long, placeholder }: { q?: string; tag?: string; plain?: boolean; long?: boolean; placeholder?: string }) {
  return (
    <div className={p.bar} data-long={on(!!long)}>
      <SearchIcon />
      <span data-ph={on(!q)}>{q ?? placeholder}</span>
      {tag ? (
        <b className={p.tag} data-plain={on(!!plain)}>
          {tag}
        </b>
      ) : null}
    </div>
  );
}

const SHELF = F.shelf.map((cut) => <Tile key={cut} cut={cut} />);

/**
 * Scene 02: Growsearch, by way of six things an ordinary store search gets
 * wrong. One scene throughout: a search bar, the store's shelf in the dark,
 * and a lens. The scene is pinned and scrolling steps through the problems:
 * each changes what is typed and what comes back, and where the product was
 * there all along, the lens goes and finds it. The seventh step is the end:
 * the lights come on, and the link to Growsearch's own page.
 */
export default function SearchFilm() {
  const { ref, step: k } = useStep<HTMLElement>();
  const live = useOnScreen(ref, "-25% 0px -25% 0px");
  const end = k === N;
  const [before, accent, after] = F.headline;
  const [endBefore, endAccent, endAfter] = F.payoff.line;
  return (
    <section ref={ref} id={ID} className={p.search} style={{ "--steps": N + 1 } as CSSProperties} data-em-tone="ink">
      <Marks id={ID} count={N + 1} />
      <div className={p.pin}>
        <div className={p.stage} data-end={on(end)} data-live={on(live)}>
          {/* The ground at dusk, going out (see .ground). */}
          <span className={p.ground} data-out="" data-sun-with="2" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          <Sun where="search" />
          {/* The words, the search bar and the shelf land as the sun does (data-sun-with: see sun.module.css). */}
          <div className={p.top} data-sun-with="2">
            <Identity name={F.name} icon={IMG.icons.search} cutout as="p" />
            <p className={`${p.head} ${p.fade}`} aria-hidden={end || undefined}>
              {before} <em>{accent}</em> {after}
            </p>
            <Count step={k} count={N} />
            <ol className={p.now}>
              {F.problems.map((pr, i) => (
                <li key={pr.title} data-on={on(i === k)} aria-hidden={i !== k || undefined}>
                  <Problem i={i} title={pr.title} accent={pr.accent} />
                </li>
              ))}
            </ol>

            <div className={p.bars} aria-hidden>
              <div data-on={on(k === 0)}>
                <div className={p.stock}>
                  {F.stock.placeholder}
                  <b>
                    <SearchIcon />
                  </b>
                </div>
              </div>
              <div data-on={on(k === 1)}>
                <Bar q={F.typo.q} tag={F.zero} />
              </div>
              <div data-on={on(k === 2)}>
                <Bar q={F.sentence.q} tag={F.zero} long />
              </div>
              <div data-on={on(k === 3)}>
                <Bar q={F.results.q} tag={F.results.count} plain />
              </div>
              <div data-on={on(k === 4)}>
                <Bar q={F.blog.q} tag={F.zero} />
              </div>
              <div data-on={on(k === 5)}>
                <Bar placeholder={F.admin.placeholder} />
              </div>
            </div>

            <div className={p.shelf} style={lensAt(Math.min(k, N - 1))} aria-hidden>
              <div className={p.grid}>{SHELF}</div>
              <div className={p.lens}>
                <div className={p.win}>
                  <div className={p.grid}>{SHELF}</div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/r2/ember/E-04a.webp" alt="" width={1254} height={1254} loading="lazy" decoding="async" />
                {FINDS.map((f, i) =>
                  f ? (
                    <div key={f.cut} className={p.found} data-on={on(i === k)}>
                      <b>{f.name}</b>
                    </div>
                  ) : null,
                )}
              </div>
              <div className={`${p.ov} ${p.rs}`} data-on={on(k === 3)}>
                {F.results.items.map((it) => (
                  <div key={it.cut}>
                    <Tile cut={it.cut} />
                    <p>{it.name}</p>
                    <u>{F.results.link}</u>
                  </div>
                ))}
              </div>
              <div className={`${p.ov} ${p.adm}`} data-on={on(k === 5)}>
                <b>{F.admin.title}</b>
                {F.admin.rows.map((row) => (
                  <div key={row}>
                    {row}
                    <span>{F.admin.none}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div aria-hidden={!end}>
            <h2 className={p.endLine}>
              {endBefore}
              <em>{endAccent}</em>
              {endAfter}
            </h2>
            <p className={p.endSub}>{F.payoff.sub}</p>
            <ul className={p.endDoes} data-does="">
              {F.payoff.does.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <div className={p.endCta}>
              <Link href={LINKS.growsearch} className={p.cta} tabIndex={end ? undefined : -1}>
                {F.cta}
                <ArrowIcon />
              </Link>
            </div>
          </div>

          <div className={p.foot} data-sun-with="2">
            <Ticks id={ID} labels={LABELS} step={k} />
          </div>
        </div>
      </div>
    </section>
  );
}
