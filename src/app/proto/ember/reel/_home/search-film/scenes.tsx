import type { CSSProperties, ReactNode } from "react";
import { productImage, productThumb } from "@/components/proto/catalog";
import {
  answeredBy,
  at,
  Box,
  Card,
  CheckIcon,
  ChatIcon,
  Click,
  Count,
  CrossIcon,
  cx,
  Hud,
  None,
  P,
  Results,
  Store,
  Swap,
  Typed,
  typedBy,
  usd,
} from "./bits";
import { STORE } from "./script";
import s from "./film.module.css";

/* What the shopper types, in the order they type it. */
const Q = {
  typo: "cofee gear under $50",
  fixed: "coffee gear under $50",
  not: "linen shirt not white",
  plain: "waterproof jacket for hiking under $100",
  blog: "coffee set for beginners",
} as const;

const Img = ({ id, big }: { id: string; big?: boolean }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={big ? productImage(id) : productThumb(id)}
    alt=""
    width={256}
    height={256}
  />
);

/* ------------------------------------------------------------------ */
/* Pages of the store that more than one beat shows                    */
/* ------------------------------------------------------------------ */

const NEW_IN = [
  "candle-amber",
  "throw-blanket-oat",
  "vase-terracotta",
  "mug-sage",
].map(P);

/** The home page: a hero and a shelf of new things. */
function Home() {
  return (
    <div className={s.home}>
      <div className={s.hero}>
        <div className={s.heroCopy}>
          <small>The coffee corner</small>
          <h2>
            Slow mornings, <em>made well.</em>
          </h2>
          <p>
            Hand-thrown mugs, glass brewers and beans roasted in small batches.
          </p>
          <span className={s.btn}>Shop coffee gear</span>
        </div>
        <div className={s.heroArt}>
          <Img id="pour-over-set" big />
          <Img id="mug-sage" />
          <Img id="coffee-beans-ethiopia" />
        </div>
      </div>
      <p className={s.shelf}>
        <b>New in</b>
        <span>View all</span>
      </p>
      <ul className={s.grid} style={{ "--cols": 4 } as CSSProperties}>
        {NEW_IN.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </ul>
    </div>
  );
}

/* A keyword search on "coffee gear under $50": the coffee shelf, dearest
   first, with no idea what "under $50" means. */
const COFFEE = [
  "hand-grinder-steel",
  "gooseneck-kettle-matte",
  "pour-over-set",
  "travel-tumbler-black",
  "mug-sage",
  "coffee-beans-ethiopia",
].map(P);
function OverBudget({ t = 0 }: { t?: number }) {
  return (
    <Results
      n={COFFEE.length}
      terms="coffee gear"
      ignored="under $50"
      t={t + 500}
    >
      {COFFEE.map((p) =>
        p.price > 50 ? (
          <Card key={p.id} p={p} bad="Over $50" price t={t + 1100} />
        ) : (
          <Card key={p.id} p={p} dim t={t + 1100} />
        ),
      )}
    </Results>
  );
}

/* A keyword search on "linen shirt not white": it drops "not" and matches
   "white", so the white shirt comes first and white things fill the page. */
const WHITE = [
  "linen-shirt-white",
  "running-shoe-white",
  "leather-sneaker-white",
  "linen-shirt-sage",
  "earbuds-white",
  "linen-shirt-sky",
].map(P);
function White({ t = 0 }: { t?: number }) {
  return (
    <Results
      n={WHITE.length}
      terms="linen shirt white"
      ignored="not"
      t={t + 500}
    >
      {WHITE.map((p) =>
        p.colour === "white" ? (
          <Card key={p.id} p={p} colour bad="White" t={t + 1100} />
        ) : (
          <Card key={p.id} p={p} colour dim t={t + 1100} />
        ),
      )}
    </Results>
  );
}

/* What four ticked filters hand back for "a waterproof jacket for hiking
   under $100": a boot, a bag and a jacket that costs $129. */
const FILTERED = [
  { p: P("hiking-boot-brown"), bad: "A boot" },
  { p: P("weekender-olive"), bad: "A bag" },
  { p: P("shell-jacket-navy"), bad: "Over $100" },
];
const TICKED = ["Outerwear", "Waterproof", "Hiking", "$50 to $100"];

/* The results the shopper asks the chat about. */
const JACKETS = [
  "shell-jacket-navy",
  "wool-coat-camel",
  "rain-jacket-yellow",
].map(P);
function Jackets() {
  return (
    <Results n={JACKETS.length} terms="jacket" big>
      {JACKETS.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </Results>
  );
}

/* Results with no way to buy from them: each card only links to its page. */
const SHELF = [
  "mug-sage",
  "coffee-beans-ethiopia",
  "travel-tumbler-black",
  "pour-over-set",
  "gooseneck-kettle-matte",
  "hand-grinder-steel",
].map(P);
const WANTED = SHELF.slice(0, 3);
function ViewOnly({ wantAt, target }: { wantAt?: number; target?: boolean }) {
  return (
    <Results n={SHELF.length} terms="coffee">
      {SHELF.map((p, i) => (
        <Card
          key={p.id}
          p={p}
          foot={
            <span
              className={s.view}
              data-cursor={target && i === 0 ? "" : undefined}
            >
              View product
              {target && i === 0 ? (
                <>
                  <i className={cx(s.ring, s.in)} style={at(2400)} />
                  <Click t={4300} />
                </>
              ) : null}
            </span>
          }
        >
          {wantAt != null && i < WANTED.length ? (
            <b className={cx(s.want, s.pop)} style={at(wantAt + i * 400)}>
              <CheckIcon />
              On my list
            </b>
          ) : null}
        </Card>
      ))}
    </Results>
  );
}

/** The store's own blog post, which says in plain words what the search can't find. */
function Blog({ t }: { t?: number }) {
  return (
    <article className={s.blog}>
      <div className={s.blogTop}>
        <div>
          <small>Journal · Brewing guides</small>
          <h2>Your first pour-over: a beginner’s guide</h2>
          <p className={s.by}>
            <i />
            By the {STORE.name} team · 6 min read
          </p>
        </div>
        <span className={s.blogArt}>
          <Img id="pour-over-set" big />
          <Img id="gooseneck-kettle-matte" />
          <Img id="coffee-beans-ethiopia" />
        </span>
      </div>
      <p className={s.lede}>
        Pour-over looks fussy. It isn’t. Hot water, ground coffee, a paper
        filter and about three minutes are all you need for a clean, sweet cup
        at home.
      </p>
      <h3>Start with the right kit</h3>
      <p className={s.hlP}>
        You don’t need much.{" "}
        <mark
          className={s.hl}
          style={at(t ?? 0)}
          data-cursor={t != null ? "" : undefined}
        >
          If you’re just starting out, the <u>Glass Pour-Over Set</u> is our
          best pick for beginners:
        </mark>{" "}
        the dripper, carafe and 40 filters come in one box, so there is nothing
        else to buy. Add a <u>Gooseneck Kettle</u> later for a slower, steadier
        pour.
        {t != null ? (
          <b className={cx(s.note, s.blogNote, s.pop)} style={at(t + 900)}>
            The store’s own advice
          </b>
        ) : null}
      </p>
      <h3>Grind, bloom, pour</h3>
      <p>
        Grind a little coarser than table salt. Wet the grounds, wait half a
        minute, then pour in slow circles until the carafe is full.
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* 1 · The search box doesn't belong                                   */
/* ------------------------------------------------------------------ */

const C1 = [
  /* A good-looking store. And one grey box that came from somewhere else. */
  () => (
    <Store
      box={
        <Box>
          <i className={cx(s.ring, s.in)} style={at(1500)} />
          <b className={cx(s.note, s.boxNote, s.pop)} style={at(2200)}>
            Not the store’s font. Not its colours.
          </b>
        </Box>
      }
    >
      <Home />
    </Store>
  ),
  /* Click it: a dropdown of blue links, straight from a plug-in. */
  () => (
    <Store
      box={
        <Box clickAt={900}>
          <div className={cx(s.drop, s.in)} style={at(1150)}>
            <small>Popular searches</small>
            <p>
              <u>coffee</u>
              <u>mug</u>
              <u>linen shirt</u>
              <u>candle</u>
            </p>
            <small>Products</small>
            {["mug-sage", "pour-over-set", "candle-amber"].map(P).map((p) => (
              <span key={p.id} className={s.dropRow}>
                <Img id={p.id} />
                <u>{p.name}</u>
                <em>{usd(p.price)}</em>
              </span>
            ))}
            <span className={s.dropAll}>See all results »</span>
          </div>
        </Box>
      }
    >
      <div className={s.dimLate} style={at(1150)}>
        <Home />
      </div>
      <div className={cx(s.cmp, s.in)} style={at(2400)}>
        <div>
          <small>The store</small>
          <b className={s.cmpStore}>Aa</b>
          <span>
            <i style={{ background: "#f6efe3" }} />
            <i style={{ background: "#22332a" }} />
            <i style={{ background: "#b4532a" }} />
          </span>
          <em>Soft serif, cream, clay</em>
        </div>
        <div data-odd="">
          <small>Its search box</small>
          <b className={s.cmpBox}>Aa</b>
          <span>
            <i style={{ background: "#fff" }} />
            <i style={{ background: "#9a9a9a" }} />
            <i style={{ background: "#1a4fd6" }} />
          </span>
          <em>System font, grey, blue links</em>
        </div>
      </div>
    </Store>
  ),
];

/* ------------------------------------------------------------------ */
/* 2 · It doesn't get how people type                                  */
/* ------------------------------------------------------------------ */

const C2 = [
  /* One letter out: nothing. */
  () => {
    const t = answeredBy(Q.typo);
    return (
      <Store box={<Box q={Q.typo} typed pressAt={t - 250} />}>
        <Swap t={t} before={<Home />}>
          <None q={Q.typo} typo="cofee" t={t + 800} />
          <Hud t={t + 400} items={[{ k: "Results", v: "0", bad: true }]} />
        </Swap>
      </Store>
    );
  },
  /* Spelled right: the budget in the sentence is ignored. */
  () => {
    const t = answeredBy(Q.fixed);
    return (
      <Store box={<Box q={Q.fixed} typed pressAt={t - 250} />}>
        <Swap t={t} before={<None q={Q.typo} typo="cofee" />}>
          <OverBudget t={t} />
          <Hud
            t={t + 1100}
            items={[{ k: "Over $50", v: "2 of 6", bad: true }]}
          />
        </Swap>
      </Store>
    );
  },
  /* "not white": white things, the white shirt first. */
  () => {
    const t = answeredBy(Q.not);
    return (
      <Store box={<Box q={Q.not} typed pressAt={t - 250} />}>
        <Swap t={t} before={<OverBudget />}>
          <White t={t} />
          <Hud t={t + 1100} items={[{ k: "White", v: "4 of 6", bad: true }]} />
        </Swap>
      </Store>
    );
  },
];

/* ------------------------------------------------------------------ */
/* 3 · You can't just say what you want                                */
/* ------------------------------------------------------------------ */

const WALL: { name: string; opts: string[] }[][] = [
  [
    {
      name: "Category",
      opts: [
        "Shirts",
        "Outerwear",
        "Knitwear",
        "Footwear",
        "Bags",
        "Accessories",
      ],
    },
    { name: "Activity", opts: ["Hiking", "Commute", "Travel", "Gym", "Beach"] },
  ],
  [
    {
      name: "Feature",
      opts: [
        "Waterproof",
        "Insulated",
        "Hooded",
        "Breathable",
        "Packable",
        "Wireless",
      ],
    },
    {
      name: "Price",
      opts: [
        "Under $25",
        "$25 to $50",
        "$50 to $100",
        "$100 to $150",
        "Over $150",
      ],
    },
  ],
  [
    {
      name: "Colour",
      opts: ["White", "Black", "Navy", "Sage", "Sand", "Yellow"],
    },
    { name: "Size", opts: ["XS", "S", "M", "L", "XL"] },
  ],
  [
    {
      name: "Material",
      opts: ["Linen", "Cotton", "Wool", "Leather", "Canvas"],
    },
    { name: "Fit", opts: ["Relaxed", "Regular", "Slim"] },
    { name: "Availability", opts: ["In stock", "Pre-order"] },
  ],
];
const OPTIONS = WALL.flat().reduce((n, g) => n + g.opts.length, 0);
/* When each of the four boxes is ticked. */
const TICK_AT = [900, 1700, 2500, 3300];

const C3 = [
  /* A whole sentence, the way you'd say it to a person: nothing. */
  () => {
    const t = answeredBy(Q.plain);
    return (
      <Store box={<Box q={Q.plain} typed pressAt={t - 250} />}>
        <Swap t={t} before={<White />}>
          <None q={Q.plain} tipAt={t + 1100} />
          <Hud t={t + 400} items={[{ k: "Results", v: "0", bad: true }]} />
        </Swap>
      </Store>
    );
  },
  /* So: the wall of checkboxes. */
  () => (
    <Store box={<Box q={Q.plain} target={false} />}>
      <div className={s.wall}>
        <p className={s.wallHead}>
          <b>Filter by</b>
          <span>Clear all</span>
          <em>Show results</em>
        </p>
        <div className={s.wallCols}>
          {WALL.map((col, c) => (
            <div key={c}>
              {col.map((g) => (
                <div key={g.name} className={s.group}>
                  <b>{g.name}</b>
                  {g.opts.map((o) => {
                    const k = TICKED.indexOf(o);
                    return (
                      <span
                        key={o}
                        className={s.opt}
                        data-cursor={k === TICKED.length - 1 ? "" : undefined}
                      >
                        <i
                          className={k >= 0 ? s.tick : undefined}
                          style={k >= 0 ? at(TICK_AT[k]) : undefined}
                        >
                          {k >= 0 ? <CheckIcon /> : null}
                          {k >= 0 ? <Click t={TICK_AT[k] - 150} /> : null}
                        </i>
                        {o}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <Hud
        t={300}
        items={[
          { k: "Checkboxes", v: OPTIONS },
          {
            k: "Ticked",
            v: (
              <Count
                steps={[
                  ["0", 0],
                  ...TICK_AT.map((ms, i): [ReactNode, number] => [
                    String(i + 1),
                    ms,
                  ]),
                ]}
              />
            ),
            bad: true,
          },
        ]}
      />
    </Store>
  ),
  /* And still wrong. */
  () => (
    <Store box={<Box q={Q.plain} target={false} />}>
      <Results n={FILTERED.length} chips={TICKED} big>
        {FILTERED.map(({ p, bad }, i) => (
          <Card
            key={p.id}
            p={p}
            bad={bad}
            price={p.price > 100}
            t={1000 + i * 800}
            target={i === 0}
          />
        ))}
      </Results>
      <Hud
        t={3600}
        items={[{ k: "Jackets under $100", v: "0 of 3", bad: true }]}
      />
    </Store>
  ),
];

/* ------------------------------------------------------------------ */
/* 4 · You can't ask it anything                                       */
/* ------------------------------------------------------------------ */

/** The store's help chat: another bolt-on, and it only knows about orders. */
function Chat({
  children,
  input,
  target = true,
}: {
  children: ReactNode;
  input?: ReactNode;
  target?: boolean;
}) {
  return (
    <div className={s.chat}>
      <p className={s.chatHead}>
        <i>?</i>
        <span>
          <b>Help chat</b>
          <small>Orders · Delivery · Returns</small>
        </span>
        <em>×</em>
      </p>
      <div className={s.chatLog}>{children}</div>
      <p className={s.chatIn} data-cursor={target ? "" : undefined}>
        <span>{input}</span>
        <b>Send</b>
      </p>
    </div>
  );
}
const Hello = ({ t }: { t?: number }) => (
  <>
    <p className={cx(s.msg, s.bot, t != null && s.in)} style={at(t ?? 0)}>
      Hi! I can help with orders, delivery and returns. Pick a topic:
    </p>
    <p className={cx(s.topics, t != null && s.in)} style={at((t ?? 0) + 600)}>
      <span>Track my order</span>
      <span>Returns</span>
      <span>Delivery times</span>
      <span>FAQs</span>
    </p>
  </>
);
/** The shopper types a line, sends it; the bot thinks, then answers. */
function Ask({
  line,
  sent,
  answered,
  children,
}: {
  line: string;
  sent: number;
  answered: number;
  children: ReactNode;
}) {
  return (
    <>
      <p className={cx(s.msg, s.me, s.in)} style={at(sent)}>
        {line}
      </p>
      <div className={s.reply}>
        <p
          className={cx(s.msg, s.bot, s.dots, s.win)}
          style={at(sent + 350, { "--w": `${answered - sent - 350}ms` })}
        >
          <i />
          <i />
          <i />
        </p>
        <div className={s.in} style={at(answered)}>
          {children}
        </div>
      </div>
    </>
  );
}
const Typing = ({ line, sent }: { line: string; sent: number }) => (
  <span className={s.win} style={at(0, { "--w": `${sent}ms` })}>
    <Typed text={line} start={600} />
  </span>
);
const ASK = ["Which of these is lightest?", "Show cheapest first"];
const SENT = ASK.map((l) => typedBy(l, 600) + 300);
const Said = ({ line, children }: { line: string; children: ReactNode }) => (
  <>
    <p className={cx(s.msg, s.me)}>{line}</p>
    {children}
  </>
);
const Sorry = () => (
  <p className={cx(s.msg, s.bot)}>
    Sorry, I can only help with orders, delivery and returns.
  </p>
);

const C4 = [
  /* Three jackets. Maybe the chat knows. */
  () => (
    <Store box={<Box q="jacket" target={false} />}>
      <Jackets />
      <span
        className={cx(s.launch, s.win)}
        style={at(0, { "--w": "1400ms" })}
        data-cursor=""
      >
        <ChatIcon />
        <Click t={1150} />
      </span>
      <div className={cx(s.chatWrap, s.in)} style={at(1400)}>
        <Chat target={false}>
          <Hello t={1900} />
        </Chat>
      </div>
    </Store>
  ),
  /* A question about the things on the page. */
  () => (
    <Store box={<Box q="jacket" target={false} />}>
      <Jackets />
      <div className={s.chatWrap}>
        <Chat input={<Typing line={ASK[0]} sent={SENT[0]} />}>
          <Hello />
          <Ask line={ASK[0]} sent={SENT[0]} answered={SENT[0] + 1300}>
            <Sorry />
          </Ask>
        </Chat>
      </div>
    </Store>
  ),
  /* A simple instruction. */
  () => (
    <Store box={<Box q="jacket" target={false} />}>
      <Jackets />
      <div className={s.chatWrap}>
        <Chat input={<Typing line={ASK[1]} sent={SENT[1]} />}>
          <Hello />
          <Said line={ASK[0]}>
            <Sorry />
          </Said>
          <Ask line={ASK[1]} sent={SENT[1]} answered={SENT[1] + 1200}>
            <p className={cx(s.msg, s.bot)}>
              I didn’t understand that. These might help:
              <u>Where is my order?</u>
              <u>How do returns work?</u>
            </p>
          </Ask>
        </Chat>
      </div>
      <Hud
        t={SENT[1] + 1500}
        items={[
          { k: "Asked", v: "2" },
          { k: "Answered", v: "0", bad: true },
        ]}
      />
    </Store>
  ),
];

/* ------------------------------------------------------------------ */
/* 5 · No "Add to cart" in the results                                 */
/* ------------------------------------------------------------------ */

const MUG = P("mug-sage");
/* The trail: each thing wanted is a product page, then a trip back to the results. */
const TRAIL = WANTED.flatMap((p) => [p, null]);
const STEP_AT = TRAIL.map((_, i) => 500 + i * 550);

const C5 = [
  /* Three things wanted, all on one results page. No button on any of them. */
  () => (
    <Store>
      <ViewOnly wantAt={700} target />
      <Hud
        t={2400}
        items={[{ k: "“Add to cart” buttons", v: "0", bad: true }]}
      />
    </Store>
  ),
  /* So: open the product page, add, go back. */
  () => (
    <Store
      cart={
        <Count
          steps={[
            ["0", 0],
            ["1", 1700],
          ]}
        />
      }
    >
      <div className={s.pdp}>
        <p className={s.crumb}>
          <u>
            ‹ Back to results
            <i className={cx(s.ring, s.in)} style={at(3200)} />
          </u>
          <span>Home / Coffee gear / {MUG.name}</span>
        </p>
        <span className={s.pdpArt}>
          <Img id={MUG.id} big />
        </span>
        <div className={s.pdpInfo}>
          <small>Coffee gear</small>
          <h2>{MUG.name}</h2>
          <b className={s.pdpPrice}>{usd(MUG.price)}</b>
          <p>{MUG.blurb} Made for the first coffee of the day.</p>
          <p className={s.pdpOpt}>
            <span>Colour</span>
            <i data-on="" style={{ background: "#9aa88f" }} />
            <i style={{ background: "#e9dfcf" }} />
            <i style={{ background: "#3a3a38" }} />
            <span>Quantity</span>
            <em>− 1 +</em>
          </p>
          <span className={s.add} data-cursor="">
            <Count
              steps={[
                ["Add to cart", 0],
                ["Added to cart", 1700],
              ]}
            />
            <Click t={1550} />
          </span>
          <ul className={s.acc}>
            <li>
              Details<i>+</i>
            </li>
            <li>
              Care<i>+</i>
            </li>
            <li>
              Delivery and returns<i>+</i>
            </li>
          </ul>
        </div>
      </div>
      <Hud
        t={300}
        items={[
          { k: "Pages opened", v: "1" },
          {
            k: "In cart",
            v: (
              <Count
                steps={[
                  ["0", 0],
                  ["1", 1700],
                ]}
              />
            ),
          },
        ]}
      />
    </Store>
  ),
  /* Three times over. */
  () => (
    <Store
      cart={
        <Count
          steps={[
            ["1", 0],
            ["2", STEP_AT[2]],
            ["3", STEP_AT[4]],
          ]}
        />
      }
    >
      <div className={s.dim}>
        <ViewOnly />
      </div>
      <div className={s.trail}>
        <b>To add three things</b>
        <ol>
          {TRAIL.map((p, i) => (
            <li
              key={i}
              className={s.in}
              style={at(STEP_AT[i])}
              data-cursor={i === TRAIL.length - 1 ? "" : undefined}
            >
              <i>{i + 1}</i>
              {p ? (
                <>
                  <span className={s.tileArt}>
                    <Img id={p.id} />
                  </span>
                  <span>{p.name}</span>
                  <em>
                    <CheckIcon />
                    Added
                  </em>
                </>
              ) : (
                <>
                  <span className={s.tileGrid}>
                    {SHELF.slice(0, 4).map((x) => (
                      <Img key={x.id} id={x.id} />
                    ))}
                  </span>
                  <span>Search results</span>
                  <em data-back="">‹ Back again</em>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
      <Hud
        t={300}
        items={[
          {
            k: "Pages opened",
            v: (
              <Count
                steps={[
                  ["0", 0],
                  ...STEP_AT.map((ms, i): [ReactNode, number] => [
                    String(i + 1),
                    ms,
                  ]),
                ]}
              />
            ),
            bad: true,
          },
          {
            k: "In cart",
            v: (
              <Count
                steps={[
                  ["1", 0],
                  ["2", STEP_AT[2]],
                  ["3", STEP_AT[4]],
                ]}
              />
            ),
          },
        ]}
      />
    </Store>
  ),
];

/* ------------------------------------------------------------------ */
/* 6 · It never read your blog                                         */
/* ------------------------------------------------------------------ */

const SET = P("pour-over-set");

const C6 = [
  /* The store's own blog says which set a beginner should buy. */
  () => (
    <Store>
      <Blog t={1500} />
    </Store>
  ),
  /* The shopper searches for exactly that. */
  () => {
    const t = answeredBy(Q.blog);
    return (
      <Store box={<Box q={Q.blog} typed pressAt={t - 250} />}>
        <Swap t={t} before={<Blog />}>
          <None q={Q.blog} />
          <Hud t={t + 400} items={[{ k: "Results", v: "0", bad: true }]} />
        </Swap>
      </Store>
    );
  },
  /* Why: the word is in the blog post, not on the product page, and the search only reads one of them. */
  () => (
    <Store box={<Box q={Q.blog} target={false} />}>
      <div className={s.why}>
        <div className={cx(s.whyCard, s.in)} style={at(400)}>
          <small>The blog post</small>
          <b>Your first pour-over: a beginner’s guide</b>
          <p>
            “…the Glass Pour-Over Set is our{" "}
            <mark>best pick for beginners</mark>…”
          </p>
          <em data-yes="">
            <CheckIcon />
            Says “beginners”
          </em>
        </div>
        <div className={cx(s.whyCard, s.in)} style={at(1300)}>
          <small>The product page</small>
          <span className={s.whyProd}>
            <Img id={SET.id} />
            <span>
              <b>{SET.name}</b>
              <i>{usd(SET.price)}</i>
            </span>
          </span>
          <p>{SET.blurb}</p>
          <em>
            <CrossIcon />
            No “beginners” here
          </em>
        </div>
        <p className={cx(s.whyBar, s.in)} style={at(2300)} data-cursor="">
          <span className={s.miniBox}>{Q.blog}</span>
          <span>only reads the product page</span>
          <b>0 results</b>
        </p>
      </div>
    </Store>
  ),
];

/* ------------------------------------------------------------------ */
/* 7 · The owner can't see any of it                                   */
/* ------------------------------------------------------------------ */

const NAV = [
  "Home",
  "Orders",
  "Products",
  "Customers",
  "Reports",
  "Online store",
];
/** The owner's side of the same store. */
function Admin({
  page,
  go,
  children,
}: {
  page: string;
  go?: string;
  children: ReactNode;
}) {
  return (
    <div className={s.adm}>
      <aside className={s.admSide}>
        <b>
          {STORE.name}
          <small>Store admin</small>
        </b>
        {NAV.map((it) => (
          <span
            key={it}
            data-on={it === page ? "" : undefined}
            data-cursor={it === go ? "" : undefined}
          >
            <i />
            {it}
            {it === go ? <Click t={3700} /> : null}
          </span>
        ))}
      </aside>
      <div className={s.admMain}>{children}</div>
    </div>
  );
}

/* The store's own numbers for the day. They are this made-up store's, not claims about any real one. */
const STATS = [
  { k: "Orders today", v: "12", line: "M0 14l8-3 8 4 8-7 8 2 8-6" },
  { k: "Sales today", v: "$486", line: "M0 12l8 2 8-6 8 3 8-7 8-1" },
  { k: "Visitors today", v: "310", line: "M0 10l8 4 8-2 8-5 8 3 8-6" },
];
const ORDERS = [
  { n: "#1042", p: P("mug-sage"), qty: 2 },
  { n: "#1041", p: P("linen-shirt-sage"), qty: 1 },
  { n: "#1040", p: P("pour-over-set"), qty: 1 },
  { n: "#1039", p: P("candle-amber"), qty: 1 },
];
const SOLD = [
  { p: P("mug-sage"), n: 9 },
  { p: P("linen-shirt-white"), n: 7 },
  { p: P("coffee-beans-ethiopia"), n: 6 },
  { p: P("candle-amber"), n: 4 },
];
const WEEK = [42, 58, 36, 71, 63, 88, 54];
const REPORTS: { name: string; note?: string }[] = [
  { name: "Sales over time", note: "Updated today" },
  { name: "Orders by product", note: "Updated today" },
  { name: "Visitors by day", note: "Updated today" },
  { name: "Returning customers", note: "Updated today" },
  { name: "Abandoned carts", note: "Updated today" },
  { name: "What shoppers searched for" },
  { name: "Searches with no results" },
  { name: "Asked for, but not stocked" },
];
const READY = REPORTS.filter((r) => r.note).length;
/* What was typed into the search box in this film, and how each one ended. */
const LOST = [
  { q: Q.typo, end: "0 results" },
  { q: Q.not, end: "White shirts" },
  { q: Q.plain, end: "0 results" },
  { q: Q.blog, end: "0 results" },
  { q: "kava drinks", end: "Not stocked" },
];

const C7 = [
  /* The owner's dashboard: everything it counts looks fine. */
  () => (
    <Admin page="Home" go="Reports">
      <h2>Today</h2>
      <div className={s.stats}>
        {STATS.map((st) => (
          <p key={st.k}>
            <small>{st.k}</small>
            <b>{st.v}</b>
            <svg viewBox="0 0 40 18" preserveAspectRatio="none">
              <path
                d={st.line}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </p>
        ))}
      </div>
      <div className={s.admCols}>
        <div className={s.panel}>
          <small>Sales this week</small>
          <p className={s.bars}>
            {WEEK.map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </p>
          <p className={s.days}>
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </p>
        </div>
        <div className={s.panel}>
          <small>Latest orders</small>
          {ORDERS.map((o) => (
            <p key={o.n} className={s.order}>
              <span>{o.n}</span>
              <span>
                {o.p.name}
                {o.qty > 1 ? ` × ${o.qty}` : ""}
              </span>
              <b>{usd(o.p.price * o.qty)}</b>
              <em>Paid</em>
            </p>
          ))}
        </div>
      </div>
      <div className={cx(s.panel, s.sold)}>
        <small>Selling best this week</small>
        <p>
          {SOLD.map(({ p, n }) => (
            <span key={p.id}>
              <Img id={p.id} />
              <b>{p.name}</b>
              <em>{n} sold</em>
            </span>
          ))}
        </p>
      </div>
    </Admin>
  ),
  /* The reports: three of them are about search, and all three are empty. */
  () => (
    <Admin page="Reports">
      <h2>Reports</h2>
      <div className={cx(s.panel, s.reports)}>
        {REPORTS.map((r, i) => {
          const k = i - READY;
          return (
            <p
              key={r.name}
              className={cx(s.report, !r.note && s.reportBad)}
              style={at(1100 + k * 600)}
              data-cursor={k === 0 ? "" : undefined}
            >
              <i />
              <span>{r.name}</span>
              <small>{r.note ?? "Nothing recorded"}</small>
              <em>{r.note ? "Ready" : "No data"}</em>
            </p>
          );
        })}
      </div>
      <Hud
        t={3100}
        items={[{ k: "Search reports with data", v: "0 of 3", bad: true }]}
      />
    </Admin>
  ),
  /* Everything typed in this film: none of it reached the owner. */
  () => (
    <Admin page="Reports">
      <h2>Search report</h2>
      <div className={s.lostCols}>
        <div className={cx(s.lost, s.in)} style={at(300)}>
          <small>Typed into the search box today</small>
          {LOST.map((l, i) => (
            <p key={l.q} className={s.in} style={at(600 + i * 400)}>
              <span className={s.miniBox}>{l.q}</span>
              <em>{l.end}</em>
              <b className={s.pop} style={at(2900 + i * 220)}>
                Not recorded
              </b>
            </p>
          ))}
        </div>
        <div className={cx(s.panel, s.empty)} data-cursor="">
          <i />
          <b>No data</b>
          <p>Your search doesn’t keep what shoppers type.</p>
        </div>
      </div>
      <Hud
        t={2900}
        items={[
          { k: "Searches", v: String(LOST.length) },
          { k: "Seen by the owner", v: "0", bad: true },
        ]}
      />
    </Admin>
  ),
];

/** Every beat of the film, by chapter then beat. Same shape as `CHAPTERS`. */
export const SCENES: (() => ReactNode)[][] = [C1, C2, C3, C4, C5, C6, C7];
