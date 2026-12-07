import { Vector3 } from "three";
import { PRODUCTS } from "../../catalog";
import type { WallEvent, WallProps } from "./types";

export const PRODUCT_INDEX = new Map(PRODUCTS.map((p, i) => [p.id, i]));
export const BAYS_IDS = [
  ...PRODUCTS.slice(0, 12),
  ...PRODUCTS.filter((p) => p.category === "drinks"),
  ...PRODUCTS.filter((p) => p.category === "coffee"),
  ...PRODUCTS.filter((p) => p.category === "skincare").slice(0, 2),
].map((p) => p.id);

export function frontIds(event: WallEvent) {
  return event.kind === "idle" ? [] : [...new Set(event.front)].filter((id) => PRODUCT_INDEX.has(id)).slice(0, 6);
}

export function slotFor(index: number, variant: WallProps["variant"]) {
  const product = PRODUCTS[index];
  const slot = variant === "hero" ? index : BAYS_IDS.indexOf(product.id);
  const displayed = variant === "hero" ? index < 40 : slot !== -1;
  const n = displayed ? slot : index % (variant === "hero" ? 40 : 24);
  const jitter = Math.sin(index * 127.1 + 31.7);
  const x = variant === "hero"
    ? (n % 8 - 3.5) * 1.22 + 1.6
    : (n < 12 ? -3.44 : 3.44) + (n % 4 - 1.5) * 1.22;
  const y = variant === "hero" ? (2 - Math.floor(n / 8)) * 1.5 : (1 - Math.floor(n % 12 / 4)) * 1.5;
  return { position: new Vector3(x + jitter * 0.04, y, -1.2), rotationY: jitter * 0.052, displayed, slot: n };
}

export function createMotion(variant: WallProps["variant"]) {
  return {
    time: 0,
    started: 0,
    seq: Number.NaN,
    kind: "idle" as WallEvent["kind"],
    front: [] as string[],
    pan: 0,
    panFrom: 0,
    cards: PRODUCTS.map((_, index) => {
      const rest = slotFor(index, variant);
      return {
        ...rest,
        current: rest.position.clone().add(new Vector3(0, 0.6, 0)),
        velocity: new Vector3(),
        target: rest.position.clone(),
        rotation: new Vector3(-0.105, rest.rotationY, 0),
        scale: 1,
        opacity: 0,
        shade: 1,
        rank: -1,
        falling: false,
        fallAt: 0,
        fallFrom: new Vector3(),
        fallRotation: new Vector3(),
        arrivedAt: -1,
        labelAlpha: 0,
        visible: rest.displayed,
      };
    }),
  };
}

export type WallMotion = ReturnType<typeof createMotion>;
export type CardMotion = WallMotion["cards"][number];

/** A new sequence cancels every deferred phase; no timers can resurrect an old query. */
export function acceptEvent(motion: WallMotion, event: WallEvent) {
  if (motion.seq === event.seq) return;
  const previous = motion.front;
  motion.front = frontIds(event);
  motion.started = motion.time;
  motion.seq = event.seq;
  motion.kind = event.kind;
  motion.panFrom = motion.pan;
  motion.cards.forEach((card, i) => {
    const id = PRODUCTS[i].id;
    card.rank = motion.front.indexOf(id);
    card.falling = event.kind === "filter" && event.dropped.includes(id) && previous.includes(id) && card.rank === -1;
    card.fallAt = motion.time;
    card.fallFrom.copy(card.current);
    card.fallRotation.copy(card.rotation);
    card.arrivedAt = -1;
    card.labelAlpha = 0;
  });
}

export function damp(current: number, target: number, lambda: number, dt: number) {
  return target + (current - target) * Math.exp(-lambda * dt);
}

function spring(card: CardMotion, stiffness: number, damping: number, dt: number) {
  // Bounded substeps keep the requested mass=1 spring stable even after a slow frame.
  const steps = Math.max(1, Math.ceil(dt * 120));
  const step = dt / steps;
  for (let n = 0; n < steps; n++) {
    for (const axis of ["x", "y", "z"] as const) {
      card.velocity[axis] += (stiffness * (card.target[axis] - card.current[axis]) - damping * card.velocity[axis]) * step;
      card.current[axis] += card.velocity[axis] * step;
    }
  }
}

export function stepMotion(
  motion: WallMotion, dt: number, variant: WallProps["variant"], reduced: boolean,
  hovered: number, pointer: { x: number; y: number },
) {
  motion.time += dt;
  const age = motion.time - motion.started;
  const recovery = motion.kind === "recover";
  if (reduced) motion.pan = recovery && age < 5.1 ? 1.6 : 0;
  else if (recovery && age >= 0.5 && age < 5.1) {
    const t = Math.min(1, (age - 0.5) / 0.6);
    motion.pan = motion.panFrom + (1.6 - motion.panFrom) * (t === 1 ? 1 : 1 - 2 ** (-10 * t));
  } else if (recovery && age < 0.5) motion.pan = motion.panFrom;
  else motion.pan = damp(motion.pan, 0, 2.4, dt);

  motion.cards.forEach((card, index) => {
    const delay = card.rank * 0.035;
    const liftAt = recovery ? 1.25 + delay : delay;
    const lifted = card.rank >= 0 && (reduced || age >= liftAt);
    const fallingAge = motion.time - card.fallAt;
    if (card.falling && !reduced && fallingAge < 0.52) {
      const t = fallingAge / 0.52;
      card.current.copy(card.fallFrom);
      card.current.y -= 3 * t * t;
      card.rotation.x = card.fallRotation.x + 0.4 * t;
      card.rotation.z = card.fallRotation.z + 0.1 * t;
      card.opacity = 1 - Math.min(1, fallingAge / 0.3);
      card.labelAlpha = 0;
      card.visible = card.opacity > 0.002;
      return;
    }
    if (card.falling) {
      // The rejected card remains absent until the next event, then returns normally.
      card.opacity = 0;
      card.visible = false;
      return;
    }

    card.target.copy(card.position);
    if (lifted) {
      card.target.set(
        (variant === "hero" ? 2.2 : -1.3) + (card.rank % 3) * 1.3,
        // The extra 0.5 unit below row one reserves actual space for 50px DOM
        // labels; the spec's 1.5-unit pitch puts those labels on the next photo.
        card.rank < 3 ? 0.55 : -1.45,
        2.4,
      );
      // The next bay is a real position in the scene, not an independent camera trick.
      if (recovery) card.target.x += motion.pan;
    }
    const loadOrder = variant === "hero" ? (card.slot % 8) * 5 + Math.floor(card.slot / 8) : card.slot;
    const loadAge = motion.time - loadOrder * 0.018;
    const nudgeTime = motion.time % 7;
    const nudgeIndex = Math.floor(motion.time / 7) * 17 % (variant === "hero" ? 40 : 24);
    if (!reduced && motion.kind === "idle" && motion.time > 7 && card.slot === nudgeIndex && nudgeTime < 0.8) {
      card.target.y += Math.sin(nudgeTime / 0.8 * Math.PI) * 0.03;
    }
    const over = hovered === index && !reduced;
    if (over) card.target.y += 0.05;
    const targetRx = (lifted ? 0 : -0.105) + (over ? -pointer.y * 0.07 : 0);
    const targetRy = (lifted ? 0 : card.rotationY) + (over ? pointer.x * 0.07 : 0);
    if (reduced) {
      card.current.copy(card.target);
      card.velocity.set(0, 0, 0);
      card.rotation.set(targetRx, targetRy, 0);
      card.scale = lifted ? 1.12 : 1;
      card.opacity = 1;
    } else {
      if (loadAge > 0 || card.rank >= 0) {
        const loading = motion.time < 1.4 && motion.kind === "idle";
        spring(card, loading ? 180 : lifted ? 120 : 140, loading ? 22 : lifted ? 18 : 20, dt);
        card.opacity = damp(card.opacity, 1, 12, dt);
      }
      card.rotation.x = damp(card.rotation.x, targetRx, 8, dt);
      card.rotation.y = damp(card.rotation.y, targetRy, 8, dt);
      card.rotation.z = damp(card.rotation.z, 0, 8, dt);
      card.scale = damp(card.scale, lifted ? 1.12 : 1, 8, dt);
    }
    const bright = motion.kind === "idle" || (card.rank >= 0 && (!recovery || reduced || age >= 1.1));
    const shade = bright ? 1 : recovery && age < 1.25 ? 0.156 : 0.262;
    // Material colors are linear; these values are sRGB #6E6E6E and #8C8C8C.
    card.shade = reduced ? shade : damp(card.shade, shade, 10, dt);
    card.visible = card.displayed || lifted || card.current.z > card.position.z + 0.1;
    const arrived = lifted && card.current.distanceToSquared(card.target) < 0.004;
    if (!arrived) card.arrivedAt = -1;
    else if (card.arrivedAt < 0) card.arrivedAt = motion.time;
    const show = arrived && (reduced || motion.time - card.arrivedAt >= 0.12);
    card.labelAlpha = reduced ? (show ? 1 : 0) : damp(card.labelAlpha, show ? 1 : 0, 18, dt);
  });
}
