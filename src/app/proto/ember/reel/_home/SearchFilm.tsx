"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { IMG } from "../../_components/assets";
import { useOnScreen, useReducedMotion } from "../../_components/hooks";
import { ArrowIcon, SearchIcon } from "../../_components/icons";
import { CUTOUT, LINKS, SEARCH_FILM as F } from "./copy";
import Shot from "./Shot";
import Steps from "./Steps";
import a from "./home.module.css";
import p from "./problems.module.css";

const N = F.problems.length;
/** How long each problem holds, in ms. */
const DWELL_MS = 4600;

/* Where the lens goes for each problem: over the product the search should
   have found (problems 2, 3 and 6), and otherwise parked on the shelf's last
   tile. A tile's column and row depend on how many the shelf has across:
   ten on a laptop, five (of the first twenty) on a phone. */
const FINDS = [undefined, F.typo.find, F.sentence.find, undefined, undefined, F.blog.find, undefined] as const;
const spot = (i: number) => ({ "--c": i % 10, "--r": Math.floor(i / 10), "--mc": i % 5, "--mr": Math.floor(i / 5) }) as CSSProperties;
const PARKED = { "--c": 9, "--r": 2, "--mc": 4, "--mr": 3 } as CSSProperties;
const LENS = FINDS.map((f) => (f ? spot((F.shelf as readonly string[]).indexOf(f.cut)) : PARKED));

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
 * Scene 02: Growsearch, by way of seven things an ordinary store search gets
 * wrong. One scene throughout: a search bar, the store's shelf in the dark,
 * and a lens. Each problem changes what is typed and what comes back; where
 * the product was there all along, the lens goes and finds it. It stops on
 * the problems. The search that gets it is on Growsearch's page.
 *
 * It only runs in the middle of the screen, and with reduced motion not
 * until asked: the buttons step it, and nothing sweeps.
 */
export default function SearchFilm() {
  const ref = useRef<HTMLElement>(null);
  const live = useOnScreen(ref, "-25% 0px -25% 0px");
  const reduced = useReducedMotion();
  const [k, setK] = useState(0);
  /* Paused or playing once the visitor has said so; until then, reduced motion decides. */
  const [held, setHeld] = useState<boolean | null>(null);
  const playing = live && !(held ?? reduced);
  const next = useCallback(() => setK((v) => (v + 1) % N), []);
  const prev = useCallback(() => setK((v) => (v + N - 1) % N), []);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(next, DWELL_MS);
    return () => clearTimeout(t);
  }, [playing, k, next]);

  const [before, accent, after] = F.headline;
  return (
    <section ref={ref} id="sc-search" className={p.search} data-em-tone="ink" data-live={on(live)}>
      <div className={p.stage}>
        <Shot className={`${p.sTop} ${a.cut}`}>
          <div className={p.row}>
            <h2 className={p.kick}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.icons.search} alt="" width={384} height={384} loading="lazy" data-cutout="" />
              {F.name}
            </h2>
            <p className={p.wo}>Without {F.name}</p>
          </div>
          <p className={p.head}>
            {before} <em>{accent}</em> {after}
          </p>
        </Shot>

        {/* For a screen reader the seven problems are a plain list; the scene below is their picture. */}
        <ol className={a.sr}>
          {F.problems.map((pr) => (
            <li key={pr.title}>
              {pr.title}. “{pr.said}”
            </li>
          ))}
        </ol>

        <div className={p.sNow} aria-hidden>
          {F.problems.map((pr, i) => (
            <div key={pr.title} data-on={on(i === k)}>
              <span>
                Problem {i + 1} of {N}
              </span>
              <b>{pr.title}</b>
              <em>“{pr.said}”</em>
            </div>
          ))}
        </div>

        <div className={p.sCta}>
          <Link href={LINKS.growsearch} className={p.cta}>
            {F.cta}
            <ArrowIcon />
          </Link>
        </div>

        <Steps label="Step through the problems" paused={!playing} onPrev={prev} onNext={next} onPause={() => setHeld(playing)} />
        <p className={a.sr} aria-live={playing ? "off" : "polite"}>
          Problem {k + 1} of {N}: {F.problems[k].title}
        </p>

        <div className={p.bars} aria-hidden>
          <div data-on={on(k === 0)}>
            <div className={p.stock}>
              {F.stock.placeholder}
              <b>{F.stock.go}</b>
            </div>
            <div className={p.stockLinks}>
              {F.stock.links.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          </div>
          <div data-on={on(k === 1)}>
            <Bar q={F.typo.q} tag={F.zero} />
          </div>
          <div data-on={on(k === 2)}>
            <Bar q={F.sentence.q} tag={F.zero} long />
          </div>
          <div data-on={on(k === 3)}>
            <Bar q={F.ask.q} />
          </div>
          <div data-on={on(k === 4)}>
            <Bar q={F.results.q} tag={F.results.count} plain />
          </div>
          <div data-on={on(k === 5)}>
            <Bar q={F.blog.q} tag={F.zero} />
          </div>
          <div data-on={on(k === 6)}>
            <Bar placeholder={F.admin.placeholder} />
          </div>
        </div>

        <div className={p.shelf} style={LENS[k]} aria-hidden>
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
                  <span>{f.note}</span>
                </div>
              ) : null,
            )}
          </div>
          <div className={`${p.ov} ${p.help}`} data-on={on(k === 3)}>
            <span>{F.ask.who}</span>
            <p>{F.ask.reply}</p>
          </div>
          <div className={`${p.ov} ${p.rs}`} data-on={on(k === 4)}>
            {F.results.items.map((it) => (
              <div key={it.cut}>
                <Tile cut={it.cut} />
                <p>{it.name}</p>
                <u>{F.results.link}</u>
              </div>
            ))}
          </div>
          <div className={`${p.ov} ${p.adm}`} data-on={on(k === 6)}>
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
    </section>
  );
}
