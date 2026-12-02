import type { CSSProperties, ReactNode } from "react";
import {
  PRODUCTS,
  productThumb,
  type Product,
} from "@/components/proto/catalog";
import { STORE } from "./script";
import s from "./film.module.css";

/* ------------------------------------------------------------------ */
/* Small tools                                                         */
/* ------------------------------------------------------------------ */

/** A catalogue product by id. Everything the film shows is one of these. */
export const P = (id: string): Product => {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error(`search-film: no product "${id}" in the catalogue`);
  return p;
};
export const usd = (n: number) => `$${n}`;
export const cx = (...c: (string | false | null | undefined)[]) =>
  c.filter(Boolean).join(" ");
/** "Start this at `ms` into the beat": every timed class reads `--d`. */
export const at = (ms: number, more?: Record<string, string | number>) =>
  ({ "--d": `${ms}ms`, ...more }) as CSSProperties;
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/* Typing: the shopper starts after a short pause and types at a steady pace. */
export const TYPE_AT = 700;
export const CPS = 45;
/** When a typed line is finished. */
export const typedBy = (text: string, start = TYPE_AT) =>
  start + text.length * CPS;
/** When the page has answered a typed search: typed, a breath, the button, the page. */
export const answeredBy = (text: string) => typedBy(text) + 550;

/** Text that types itself in. A still frame (reduced motion) shows it whole. */
export function Typed({
  text,
  start = TYPE_AT,
}: {
  text: string;
  start?: number;
}) {
  return (
    <span className={s.typed} style={at(start)}>
      {Array.from(text, (ch, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {ch}
        </span>
      ))}
      <i className={s.caret} />
    </span>
  );
}

/** A number (or word) that changes at set times. `steps` are [value, shown from ms]. A still frame shows the last. */
export function Count({ steps }: { steps: [ReactNode, number][] }) {
  return (
    <span className={s.count}>
      {steps.map(([v, t], i) => {
        const next = steps[i + 1];
        return (
          <span
            key={i}
            className={next ? s.win : s.show}
            style={next ? at(t, { "--w": `${next[1] - t}ms` }) : at(t)}
          >
            {v}
          </span>
        );
      })}
    </span>
  );
}

/** The ring a click leaves. Sits in the middle of its (positioned) parent. */
export const Click = ({ t }: { t: number }) => (
  <i className={s.click} style={at(t)} />
);

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
export const SearchIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </svg>
);
export const CartIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke}>
    <path d="M5 8h14l-1.2 11H6.2z" />
    <path d="M9 8V6.5a3 3 0 016 0V8" />
  </svg>
);
export const ChatIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke}>
    <path d="M4 5h16v11H10l-4.5 3.5V16H4z" />
  </svg>
);
export const CheckIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke} strokeWidth={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const CrossIcon = () => (
  <svg viewBox="0 0 24 24" {...stroke} strokeWidth={3}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* The store                                                           */
/* ------------------------------------------------------------------ */

/**
 * The store's search box: a grey bolt-on that came with a plug-in, in the
 * system font, with a gradient button. It is the one thing on the page that
 * is not in the store's own look, on purpose.
 */
export function Box({
  q,
  typed,
  pressAt,
  clickAt,
  target = true,
  children,
}: {
  /** What is in the box. Empty shows the placeholder. */
  q?: string;
  /** Type `q` in at the start of the beat, rather than show it whole. */
  typed?: boolean;
  /** When the Search button is pressed. */
  pressAt?: number;
  clickAt?: number;
  /** The pointer rests here on this beat. */
  target?: boolean;
  /** Things that hang off the box: its dropdown, a ring. */
  children?: ReactNode;
}) {
  return (
    <div className={s.box} data-cursor={target ? "" : undefined}>
      <span className={s.boxIn}>
        {q ? (
          typed ? (
            <Typed text={q} />
          ) : (
            q
          )
        ) : (
          <span className={s.ph}>Search...</span>
        )}
      </span>
      <span
        className={cx(s.boxBtn, pressAt != null && s.press)}
        style={pressAt != null ? at(pressAt) : undefined}
      >
        Search
      </span>
      {clickAt != null ? <Click t={clickAt} /> : null}
      {children}
    </div>
  );
}

/** The store's page: announcement bar, header (name, nav, the search box, cart), then the page itself. */
export function Store({
  box,
  cart,
  children,
}: {
  box?: ReactNode;
  cart?: ReactNode;
  children: ReactNode;
}) {
  const [first, second] = STORE.name.split(" & ");
  return (
    <div className={s.store}>
      <p className={s.announce}>
        Free delivery on orders over $60
        <span> · Packed by hand, sent in two days</span>
      </p>
      <header className={s.head}>
        <b className={s.logo}>
          {first} <em>&amp;</em> {second}
        </b>
        <nav className={s.nav}>
          <span>Coffee</span>
          <span>Home</span>
          <span>Clothing</span>
          <span>Skincare</span>
          <span>Journal</span>
        </nav>
        {box ?? <Box target={false} />}
        <span className={s.cart}>
          <CartIcon />
          {cart ? <b>{cart}</b> : null}
        </span>
      </header>
      <div className={s.body}>{children}</div>
    </div>
  );
}

/**
 * One page gives way to the next, part-way through a beat (the search is
 * typed over the old page, then the new one loads). A still frame shows only
 * the new page.
 */
export function Swap({
  t,
  before,
  children,
}: {
  t: number;
  before: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className={s.before} style={at(t)}>
        {before}
      </div>
      <div className={s.after} style={at(t)}>
        {children}
      </div>
    </>
  );
}

/** The film's own counter, pinned over the page: what an explainer would burn in. */
export function Hud({
  t = 0,
  items,
}: {
  t?: number;
  items: { k: string; v: ReactNode; bad?: boolean }[];
}) {
  return (
    <p className={cx(s.hud, s.in)} style={at(t)}>
      {items.map((it) => (
        <span key={it.k}>
          <small>{it.k}</small>
          <b data-bad={it.bad ? "" : undefined}>{it.v}</b>
        </span>
      ))}
    </p>
  );
}

/** A product card in the store's own look. `bad` flags it (a red ring and a label) at `t`; `dim` fades it back then instead. */
export function Card({
  p,
  bad,
  t = 0,
  dim,
  price,
  colour,
  foot,
  target,
  children,
}: {
  p: Product;
  bad?: string;
  t?: number;
  dim?: boolean;
  /** The price is what is wrong: mark it too. */
  price?: boolean;
  /** Name the colour beside the title (the linen shirts all share a name). */
  colour?: boolean;
  foot?: ReactNode;
  target?: boolean;
  children?: ReactNode;
}) {
  return (
    <li
      className={cx(s.card, bad && s.cardBad, dim && s.cardDim)}
      style={at(t)}
      data-cursor={target ? "" : undefined}
    >
      <span className={s.cardImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productThumb(p.id)} alt="" width={256} height={256} />
      </span>
      <span className={s.cardName}>
        {p.name}
        {colour ? <small> · {cap(p.colour)}</small> : null}
      </span>
      <span className={cx(s.cardPrice, price && s.priceBad)}>
        {usd(p.price)}
      </span>
      {foot}
      {bad ? <b className={s.flag}>{bad}</b> : null}
      {children}
    </li>
  );
}

/** The search plug-in's results page: its own plain heading, then the store's cards. */
export function Results({
  n,
  terms,
  ignored,
  t = 0,
  cols = 3,
  chips,
  big,
  children,
}: {
  n: number;
  terms?: string;
  /** The part of the query the search threw away, pointed out at `t`. */
  ignored?: string;
  t?: number;
  cols?: number;
  chips?: string[];
  /** Few results: larger cards. */
  big?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={s.res}>
      <p className={s.resHead}>
        <b>
          {n} result{n === 1 ? "" : "s"}
        </b>
        {terms ? <> for “{terms}”</> : null}
        {chips?.map((c) => (
          <span key={c} className={s.chip}>
            {c} ×
          </span>
        ))}
        {ignored ? (
          <span className={cx(s.ignored, s.pop)} style={at(t)}>
            Ignored: “{ignored}”
          </span>
        ) : null}
      </p>
      <ul
        className={cx(s.grid, big && s.gridBig)}
        style={{ "--cols": cols } as CSSProperties}
      >
        {children}
      </ul>
    </div>
  );
}

/* What the "No results" page offers instead: things that have nothing to do with the search. */
const POPULAR = [
  "candle-amber",
  "throw-blanket-oat",
  "linen-shirt-sage",
  "sunglasses-tortoise",
].map(P);

/** The plug-in's "No results" page. `typo` is the word it tripped on, underlined at `t`. */
export function None({
  q,
  typo,
  t = 0,
  tipAt,
}: {
  q: string;
  typo?: string;
  t?: number;
  tipAt?: number;
}) {
  const [head, tail] = typo ? q.split(typo) : [q, ""];
  return (
    <>
      <div className={s.none}>
        <span className={s.noneIcon}>
          <SearchIcon />
        </span>
        <b>No results found</b>
        <p>
          We couldn’t find anything for “{head}
          {typo ? (
            <u className={s.squig} style={at(t)}>
              {typo}
            </u>
          ) : null}
          {tail}”.
        </p>
        <ul>
          <li>Check your spelling</li>
          <li>Try fewer words</li>
          <li>
            <span
              className={tipAt != null ? s.tip : undefined}
              style={tipAt != null ? at(tipAt) : undefined}
            >
              Or use the filters
            </span>
          </li>
        </ul>
      </div>
      <div className={s.popular}>
        <p className={s.shelf}>
          <b>Popular right now</b>
          <span>View all</span>
        </p>
        <ul className={s.grid} style={{ "--cols": 4 } as CSSProperties}>
          {POPULAR.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </ul>
      </div>
    </>
  );
}
