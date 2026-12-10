/* The mascot's face, drawn on a canvas that is laid on the body like felt.
   Drawn in the toy's own units (y up), centred on the middle of the body's
   front panel; the canvas covers FACE_HALF units either side. */
export const EXPRESSIONS = ["neutral", "happy", "wink", "surprised", "talk", "thinking"] as const;
export type Expression = (typeof EXPRESSIONS)[number];

export const FACE_HALF = 0.735;
export const FACE_SIZE = 512;
const CHARCOAL = "#18202A", ORANGE = "#FD571E";

type Ctx = CanvasRenderingContext2D;

/** Each felt piece is drawn at this size about its own centre. The pieces were
    designed a little big; at 0.8 the face matches the plush photos. */
const FEATURE = 0.8;
function at(ctx: Ctx, x: number, y: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(FEATURE, FEATURE);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}

function roundEye(ctx: Ctx, x: number, y: number, open: number, scale = 1, sparkle = false) {
  const rx = 0.218 * scale, ry = Math.max(0.035, 0.268 * scale * open);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  if (sparkle && open > 0.7) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(x - 0.07, y + 0.1, 0.072, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 0.085, y - 0.08, 0.036, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CHARCOAL;
  }
}
/** A closed, smiling eye: a thick arch. */
function archEye(ctx: Ctx, x: number, y: number) {
  ctx.lineWidth = 0.098;
  ctx.beginPath();
  ctx.moveTo(x - 0.2, y - 0.08);
  ctx.bezierCurveTo(x - 0.15, y + 0.16, x + 0.15, y + 0.16, x + 0.2, y - 0.08);
  ctx.stroke();
}
function smile(ctx: Ctx, x: number, y: number, width = 0.115) {
  ctx.lineWidth = 0.066;
  ctx.beginPath();
  ctx.moveTo(x - width, y);
  ctx.bezierCurveTo(x - width * 0.8, y - 0.115, x + width * 0.8, y - 0.115, x + width, y);
  ctx.stroke();
}
/** An open mouth: flat on top, round underneath. `open` is 0..1. */
function openMouth(ctx: Ctx, y: number, width: number, depth: number, tongue: boolean) {
  const path = new Path2D();
  path.moveTo(-width, y);
  path.lineTo(width, y);
  path.bezierCurveTo(width * 0.95, y - depth * 1.32, -width * 0.95, y - depth * 1.32, -width, y);
  path.closePath();
  ctx.lineWidth = 0.05;
  ctx.fill(path);
  ctx.stroke(path);
  if (tongue) {
    ctx.save();
    ctx.clip(path);
    ctx.fillStyle = ORANGE;
    ctx.beginPath();
    ctx.ellipse(0, y - depth * 0.98, width * 0.5, depth * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Draw one face. `blink` 0 = eyes open, 1 = shut. `mouth` 0..1 is how far the
    mouth is open while talking. */
export function drawFace(ctx: Ctx, expression: Expression, blink: number, mouth: number) {
  const k = FACE_SIZE / (FACE_HALF * 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
  ctx.setTransform(k, 0, 0, -k, FACE_SIZE / 2, FACE_SIZE / 2);
  ctx.fillStyle = ctx.strokeStyle = CHARCOAL;
  ctx.lineCap = ctx.lineJoin = "round";
  const open = 1 - blink, ex = 0.415, ey = 0.0;
  const eye = (x: number, y: number, scale = 1, sparkle = false) => at(ctx, x, y, () => roundEye(ctx, x, y, open, scale, sparkle));
  const arch = (x: number, y: number) => at(ctx, x, y - 0.02, () => archEye(ctx, x, y));
  const smiling = (y: number) => at(ctx, 0, y - 0.06, () => smile(ctx, 0, y));
  switch (expression) {
    case "happy":
      arch(-ex, ey + 0.03); arch(ex, ey + 0.03);
      at(ctx, 0, -0.3, () => openMouth(ctx, -0.15, 0.185, 0.27, true));
      break;
    case "wink":
      eye(-ex, ey); arch(ex, ey + 0.02);
      smiling(-0.17);
      break;
    case "surprised":
      eye(-ex, ey + 0.02, 1.06, true); eye(ex, ey + 0.02, 1.06, true);
      at(ctx, 0, -0.26, () => { ctx.beginPath(); ctx.ellipse(0, -0.26, 0.062, 0.08, 0, 0, Math.PI * 2); ctx.fill(); });
      break;
    case "talk":
      eye(-ex, ey); eye(ex, ey);
      if (mouth < 0.12) smiling(-0.17);
      else at(ctx, 0, -0.16 - (0.07 + 0.2 * mouth) * 0.5, () => openMouth(ctx, -0.16, 0.1 + 0.035 * mouth, 0.07 + 0.2 * mouth, false));
      break;
    case "thinking":
      eye(-ex + 0.045, ey + 0.065, 0.94); eye(ex + 0.045, ey + 0.065, 0.94);
      at(ctx, 0.11, -0.22, () => { ctx.lineWidth = 0.062; ctx.beginPath(); ctx.moveTo(0.02, -0.25); ctx.quadraticCurveTo(0.12, -0.25, 0.2, -0.19); ctx.stroke(); });
      break;
    default:
      eye(-ex, ey); eye(ex, ey);
      smiling(-0.17);
  }
}
