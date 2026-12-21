import { CanvasTexture, Float32BufferAttribute, PlaneGeometry, SRGBColorSpace } from "three";
import { PROJECT, TASKS } from "./copy";

// One strip, one print run. The fourth line is inside the machine at rest.
const WIDTH = 3.65;
const ROW = 0.68;
const HEIGHT = 1.18 + 4 * ROW;

function texture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export async function printTicket(font: string) {
  const tasks = TASKS.slice(0, 4);
  const faces = await Promise.all(tasks.map(async ({ who }) => {
    const image = new Image();
    image.src = `/r2/reel/plush/role/team-${who}.webp`;
    await image.decode();
    return image;
  }));
  await document.fonts.load(`600 80px ${font}`);

  const scale = 360;
  return texture(WIDTH * scale, HEIGHT * scale, (ctx) => {
    ctx.scale(scale, scale);
    ctx.fillStyle = "#fffbf3";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const ink = "#32171a";
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    ctx.font = `700 0.39px ${font}`;
    ctx.letterSpacing = "-0.014px";
    ctx.fillText(PROJECT, 0.27, 0.56);
    ctx.lineWidth = 0.015;
    ctx.strokeStyle = "#b6947e";
    ctx.setLineDash([0.06, 0.05]);
    ctx.beginPath();
    ctx.moveTo(0.28, 0.92);
    ctx.lineTo(WIDTH - 0.28, 0.92);
    ctx.stroke();
    ctx.setLineDash([]);

    tasks.forEach(({ title, col }, i) => {
      const y = 1.32 + i * ROW;
      ctx.save();
      ctx.translate(0.43, y);
      ctx.beginPath();
      ctx.arc(0, 0, 0.148, 0, Math.PI * 2);
      if (col === 2) {
        ctx.fillStyle = "#362021";
        ctx.fill();
        ctx.strokeStyle = "#fffaf2";
        ctx.lineWidth = 0.032;
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-0.065, 0);
        ctx.lineTo(-0.02, 0.044);
        ctx.lineTo(0.071, -0.047);
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#f35519";
        ctx.lineWidth = 0.035;
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = col === 2 ? "#705754" : ink;
      ctx.font = `${col === 2 ? 500 : 650} 0.254px ${font}`;
      ctx.letterSpacing = "-0.004px";
      ctx.fillText(title, 0.75, y + 0.01);
      ctx.fillStyle = ["#f4e0c7", "#ffd5b0", "#ffad78", "#f4e0c7"][i];
      ctx.beginPath();
      ctx.arc(3.12, y, 0.265, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(faces[i], 2.8, y - 0.32, 0.64, 0.64);
    });
  });
}

// Roll stock bends towards the reader as it leaves the platen, then curls
// back at the cut. UVs stay attached to the ink as more stock is fed out.
export function ticketGeometry() {
  const across = 64;
  const down = 48;
  const paper = new PlaneGeometry(WIDTH, HEIGHT, across, down);
  const { position, uv } = paper.attributes;
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const row = Math.floor(i / (across + 1));
    const tooth = row === 0 && i % 2 ? 0.054 : 0;
    const d = HEIGHT * row / down + tooth;
    const z = -0.16 * Math.exp(-5 * d) + 0.25 * Math.sin(d * 1.86) * Math.min(1, (HEIGHT - d) / 1.15);
    position.setY(i, HEIGHT - d);
    position.setZ(i, z);
    uv.setY(i, 1 - d / HEIGHT);
    const shade = 0.91 + 0.085 * Math.sin(3.2 * d) + 0.025 * (0.5 - uv.getX(i));
    colors.set([shade + 0.05, shade, shade - 0.045], i * 3);
  }
  paper.setAttribute("color", new Float32BufferAttribute(colors, 3));
  paper.computeVertexNormals();
  return paper;
}

export function floorShadow() {
  return texture(768, 512, (ctx) => {
    for (const [blur, alpha, width, height] of [[34, 0.28, 490, 268], [18, 0.42, 440, 235], [6, 0.45, 406, 200]]) {
      ctx.fillStyle = `rgba(86, 23, 6, ${alpha})`;
      ctx.filter = `blur(${blur}px)`;
      ctx.beginPath();
      ctx.roundRect(384 - width / 2, 256 - height / 2, width, height, 52);
      ctx.fill();
    }
  });
}
