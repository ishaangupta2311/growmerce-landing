"use client";

import { ISSUE } from "./sample";
import { useRef, useState, type PointerEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import m from "./mailer.module.css";

const layouts = {
  Newsletter: ["Title", "Image", "Story"],
  Postcard: ["Image", "Title", "Story"],
} as const;
type Layout = keyof typeof layouts;
type Block = (typeof layouts)[Layout][number];

function Content({ block }: { block: Block }) {
  if (block === "Title") return <b>{ISSUE.name}</b>;
  if (block === "Image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={ISSUE.art} width={1200} height={490} alt="A winding path through sunlit hills" draggable={false} />;
  }
  return <p>{ISSUE.story}</p>;
}

/** A local, three-block sample. Grip handles capture touch drags without
 * taking over page scrolling on the rest of the email. */
export default function Editor() {
  const [layout, setLayout] = useState<Layout>("Newsletter");
  const [order, setOrder] = useState<readonly Block[]>(layouts.Newsletter);
  const [drag, setDrag] = useState<{ block: Block; start: number; offset: number; target: number }>();
  const sheet = useRef<HTMLOListElement>(null);

  function move(block: Block, target: number) {
    const next = order.filter((item) => item !== block);
    next.splice(target, 0, block);
    setOrder(next);
  }

  function track(e: PointerEvent) {
    if (!drag || !sheet.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const target = Array.from(sheet.current.children).findIndex((row) => row.getBoundingClientRect().bottom > e.clientY);
    setDrag({ ...drag, offset: e.clientY - drag.start, target: target < 0 ? order.length - 1 : target });
  }

  return (
    <section className={m.editor} data-em-tone="bone" id="editor">
      <div className={m.spread}>
        <div className={m.copy}>
          <h2>Make it <em>yours.</em></h2>
          <p>Pick a ready-made template. Drag and drop the blocks to design your email.</p>
          <div className={m.layouts} role="group" aria-label="Sample email template">
            {(Object.keys(layouts) as Layout[]).map((name) => (
              <button key={name} type="button" aria-pressed={layout === name}
                onClick={() => { setLayout(name); setOrder(layouts[name]); }}>
                <span aria-hidden>{layouts[name].map((item) => <i key={item} data-block={item} />)}</span>
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className={m.sheet} data-layout={layout}>
          <div className={m.caption}>Sample email <span>{layout}</span></div>
          <ol ref={sheet} aria-label="Reorder email blocks">
            {order.map((block, i) => (
              <li key={block} data-target={drag && drag.target === i && drag.block !== block ? "" : undefined}>
                <div className={m.block} data-dragging={drag?.block === block ? "" : undefined}
                  style={drag?.block === block ? { transform: `translateY(${drag.offset}px)` } : undefined}>
                  <span aria-hidden className={m.grip}
                    onPointerDown={(e) => {
                      if (!e.isPrimary || e.button !== 0) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDrag({ block, start: e.clientY, offset: 0, target: i });
                    }}
                    onPointerMove={track}
                    onPointerUp={() => { if (drag) move(block, drag.target); setDrag(undefined); }}
                    onLostPointerCapture={() => setDrag(undefined)}>
                    <GripVertical size={19} />
                  </span>
                  <Content block={block} />
                  <div className={m.arrows}>
                    <button type="button" aria-label={`Move ${block} up`} disabled={i === 0} onClick={() => move(block, i - 1)}><ArrowUp size={15} /></button>
                    <button type="button" aria-label={`Move ${block} down`} disabled={i === order.length - 1} onClick={() => move(block, i + 1)}><ArrowDown size={15} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
