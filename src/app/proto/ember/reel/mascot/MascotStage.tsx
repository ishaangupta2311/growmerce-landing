"use client";

import { useState } from "react";
import PlushMascot, { ACTIONS, EXPRESSIONS, type Expression, type MascotAction } from "@/components/proto/reel/mascot3d";
import m from "./mascot.module.css";

const BACKDROPS = ["bone", "sand", "orange"] as const;
type Backdrop = (typeof BACKDROPS)[number];
const pick = <T extends string>(list: readonly T[], value: string | undefined, fallback: T) => (list as readonly string[]).includes(value ?? "") ? (value as T) : fallback;

export default function MascotStage(initial: { backdrop?: string; expression?: string; action?: string; turn?: number }) {
  const [backdrop, setBackdrop] = useState<Backdrop>(pick(BACKDROPS, initial.backdrop, "bone"));
  const [expression, setExpression] = useState<Expression>(pick(EXPRESSIONS, initial.expression, "neutral"));
  const [action, setAction] = useState<MascotAction>(pick(ACTIONS, initial.action, "idle"));
  const [actionKey, setActionKey] = useState(0);
  const play = (next: MascotAction) => { setAction(next); setActionKey(k => k + 1); };

  return (
    <section className={m.stage} data-backdrop={backdrop} data-em-tone={backdrop === "orange" ? "ink" : "bone"}>
      <p className={m.slate}><i aria-hidden="true" />Mascot · live 3D</p>
      <h1 className={m.title}>Say hello.</h1>
      <PlushMascot className={m.mascot} expression={expression} action={action} actionKey={actionKey} turn={initial.turn}
        onActionEnd={() => setAction("idle")} />
      <div className={m.controls}>
        <div className={m.row} role="group" aria-label="Face">
          <span>Face</span>
          {EXPRESSIONS.map(e => <button type="button" key={e} aria-pressed={expression === e} onClick={() => setExpression(e)}>{e}</button>)}
        </div>
        <div className={m.row} role="group" aria-label="Move">
          <span>Move</span>
          {ACTIONS.map(a => <button type="button" key={a} aria-pressed={action === a} onClick={() => play(a)}>{a}</button>)}
        </div>
        <div className={m.row} role="group" aria-label="Backdrop">
          <span>On</span>
          {BACKDROPS.map(b => <button type="button" key={b} aria-pressed={backdrop === b} onClick={() => setBackdrop(b)}>{b}</button>)}
        </div>
      </div>
    </section>
  );
}
