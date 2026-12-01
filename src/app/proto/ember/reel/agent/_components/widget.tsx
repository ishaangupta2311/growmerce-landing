import type { CSSProperties, ReactNode } from "react";
import { productImage, type Product } from "@/components/proto/catalog";
import { ChatIcon, CheckIcon, CloseIcon } from "../../../_components/icons";
import { money } from "../../../_components/ui";
import { PLUSH, Words } from "../../_tools/bits";
import { ASSISTANT, EARBUDS, HEADPHONES, SHELF } from "./copy";
import a from "../agent.module.css";

/* The assistant's real storefront UI, rebuilt in HTML from the widget's own
   styles (digital-salesman-app/extensions/chat-bubble/assets: chat.css,
   presence.css, call-pill.js) and the App Store listing slides: a charcoal
   call pill, a white chat card with a grey reply bubble, product cards with a
   black footer and a white "Add" pill, a dark "said" pill with an orange mic.
   The widget's 2D avatar is replaced by the plush everywhere. */

export type Mood = "happy" | "listen" | "talk" | "think" | "wink";
const FACE: Record<Mood, string> = { happy: "e-happy", listen: "p-front", talk: "p-talk", think: "e-thinking", wink: "e-wink" };

/** The round avatar: the plush on brand orange. Every mood it may show is stacked, so a change is a cross-fade with nothing to load. */
export function Ava({ mood, moods = [mood], className = "" }: { mood: Mood; moods?: Mood[]; className?: string }) {
  return (
    <span className={`${a.ava} ${className}`}>
      {moods.map((m) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={m} src={`${PLUSH}/${FACE[m]}.webp`} alt="" width={900} height={900} data-on={m === mood ? "" : undefined} />
      ))}
    </span>
  );
}

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <rect x="9" y="3.5" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
      <path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21" />
    </svg>
  );
}

export function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 8h12l1 12H5L6 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

export type PillMode = "idle" | "listening" | "thinking" | "speaking";
/* The real pill's own lines (presence.js STATE_LINES). */
const PILL_LINE: Record<PillMode, string> = { idle: "Tap to talk. I’ll show you around.", listening: "Listening", thinking: "One sec…", speaking: "Speaking" };
const PILL_MOOD: Record<PillMode, Mood> = { idle: "happy", listening: "listen", thinking: "think", speaking: "talk" };
const BARS = [0.5, 0.9, 0.6, 1, 0.7, 0.45, 0.85, 0.55];

/** The call pill that sits on the store: waiting to be tapped, then listening, thinking, speaking. */
export function Pill({ mode, name = ASSISTANT, className = "", style }: { mode: PillMode; name?: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`${a.pill} ${className}`} data-mode={mode} style={style}>
      <span className={a.pillAva}>
        <Ava mood={PILL_MOOD[mode]} moods={["happy", "listen", "think", "talk"]} />
      </span>
      <span className={a.pillTx}>
        <b>{name}</b>
        <span key={mode}>{PILL_LINE[mode]}</span>
      </span>
      <span className={a.pillEnd}>
        <span className={a.pillChat}>
          <ChatIcon />
        </span>
        <span className={a.wave} aria-hidden>
          {BARS.map((h, i) => (
            <i key={i} style={{ "--h": h, "--i": i } as CSSProperties} />
          ))}
        </span>
        <span className={a.hang}>
          <CloseIcon />
        </span>
      </span>
    </div>
  );
}

/** What the shopper just said: the dark pill with the orange mic. Words arrive one by one when `live`. */
export function Said({ text, live = false, className = "" }: { text: string; live?: boolean; className?: string }) {
  return (
    <p className={`${a.said} ${className}`}>
      <span className={a.mic}>
        <MicIcon />
      </span>
      <span className={a.saidTx}>{live ? <Words text={`“${text}”`} step={210} lead={250} /> : `“${text}”`}</span>
    </p>
  );
}

/** The assistant's reply: the widget's grey bubble. */
export function Bubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`${a.bubble} ${className}`}>{children}</p>;
}

/** The white chat card with its header. */
export function ChatCard({ mood, children, className = "" }: { mood: Mood; children: ReactNode; className?: string }) {
  return (
    <div className={`${a.chat} ${className}`}>
      <div className={a.chatTop}>
        <Ava mood={mood} moods={["happy", "think", "talk"]} />
        <b>{ASSISTANT}</b>
        <CloseIcon />
      </div>
      <div className={a.chatBody}>{children}</div>
    </div>
  );
}

/** A product card as the widget draws it: picture on white, name on a black footer. */
export function PCard({ product, children }: { product: Product; children?: ReactNode }) {
  return (
    <div className={a.pcard}>
      <div className={a.pcardImg}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={productImage(product.id)} alt={product.name} loading="lazy" width={512} height={512} />
      </div>
      <div className={a.pcardFoot}>
        <b>{product.name}</b>
        {children}
      </div>
    </div>
  );
}

export function Tick({ children, on }: { children: ReactNode; on: boolean }) {
  return (
    <span className={a.tick} data-on={on ? "" : undefined}>
      <i>
        <CheckIcon />
      </i>
      {children}
    </span>
  );
}

/**
 * The shop the visit happens in: a browser window with a shelf of six demo
 * products. `ring` lights the tiles the assistant is talking about, `pointer`
 * is the tile the plush is standing at, `cart` is the count in the corner
 * and `fly` sends the headphones up to it. Everything inside is sized in em
 * off the window's own width, so it is the same picture at any size.
 */
export function Store({ cart = 0, ring = [], pointer = null, fly = false, rows = 2, children, className = "" }: { cart?: number; ring?: string[]; pointer?: string | null; fly?: boolean; rows?: 1 | 2; children?: ReactNode; className?: string }) {
  return (
    <div className={`${a.store} ${className}`} data-rows={rows}>
      <div className={a.storeWin}>
        <div className={a.storeIn}>
          <div className={a.chrome} aria-hidden>
            <i />
            <i />
            <i />
            <span>yourstore.com</span>
          </div>
          <div className={a.shopNav}>
            <b>Your store</b>
            <span className={a.shopLinks} aria-hidden>
              <span>Shop</span>
              <span>New</span>
              <span>Sale</span>
            </span>
            <span className={a.cartBtn} data-full={cart > 0 ? "" : undefined} aria-label={`Cart: ${cart}`}>
              <CartIcon />
              <i key={cart}>{cart}</i>
            </span>
          </div>
          <ul className={a.shelf}>
            {SHELF.map((p) => {
              const target = p.id === HEADPHONES.id || p.id === EARBUDS.id;
              return (
                <li key={p.id} className={a.tile} data-ring={ring.includes(p.id) ? "" : undefined} data-target={target ? "" : undefined}>
                  <div className={a.tileImg}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={productImage(p.id)} alt={p.name} loading="lazy" width={512} height={512} />
                  </div>
                  <span className={a.tileName}>{p.name}</span>
                  <span className={a.tilePrice}>{money(p.price)}</span>
                  {target ? (
                    <span className={`${a.pointer} ${p.id === EARBUDS.id ? a.pointerB : ""}`} data-on={pointer === p.id ? "" : undefined} aria-hidden>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${PLUSH}/p-point-left.webp`} alt="" loading="lazy" width={900} height={900} />
                    </span>
                  ) : null}
                  {p.id === HEADPHONES.id ? (
                    <span className={a.flyer} data-go={fly ? "" : undefined} aria-hidden>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={productImage(p.id)} alt="" loading="lazy" width={512} height={512} />
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {children}
    </div>
  );
}
