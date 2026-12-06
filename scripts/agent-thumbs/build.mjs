#!/usr/bin/env node
/* Covers for the five clips of the Agent's problem film (home page, scene
   01, "Video"). Each is template.html filled in and photographed:
   a frame of the clip's own footage in a window, and the problem's name.

     node scripts/agent-thumbs/build.mjs

   Needs ffmpeg and Chrome, and the network once (the three webfonts).
   Writes public/r2/reel/films/agent/thumbs/p1 … p5.webp, 1600 by 1150.
   The titles are AGENT_FILM.problems in copy.ts; keep the two in step. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const films = join(root, "public/r2/reel/films/agent");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/* clip: which clip the frame is cut from; at: seconds into it; pos/zoom:
   how the frame sits in the window (CSS background-position / -size). */
const THUMBS = [
  { title: "Too many <em>results</em>", size: 172, clip: 1, at: 7.5, url: "boat-lifestyle.com/collections/true-wireless-earbuds", pos: "0 -70px", zoom: "128%" },
  { title: "Filters <em>fail</em>", size: 196, clip: 2, at: 8, url: "amazon.in/s?k=earbuds", pos: "0 -66px", zoom: "126%" },
  { title: "Choosing is <em>exhausting</em>", size: 150, clip: 3, at: 7, url: "amazon.in", pos: "0 0", zoom: "100%" },
  { title: "The store doesn’t speak your <em>language</em>", size: 112, clip: 4, at: 10, url: "boat-lifestyle.com/collections/true-wireless-earbuds", pos: "0 -44px", zoom: "108%" },
  /* Clip 5 is words on black, cut off at its right edge: its cover shows
     the question nobody answers, from clip 4 of the same film. */
  { title: "No one to <em>ask</em>", size: 196, clip: 4, at: 6.5, url: "boat-lifestyle.com/collections/true-wireless-earbuds", pos: "0 -44px", zoom: "108%" },
];

const tmp = mkdtempSync(join(tmpdir(), "agent-thumbs-"));
const template = readFileSync(join(here, "template.html"), "utf8");
const browser = await puppeteer.launch({ executablePath: CHROME });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1150, deviceScaleFactor: 1 });
  for (const [i, t] of THUMBS.entries()) {
    const frame = join(tmp, `f${i + 1}.png`);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(t.at), "-i", join(films, `p${t.clip}.mp4`), "-frames:v", "1", frame]);
    const fill = { n: String(i + 1).padStart(2, "0"), title: t.title, size: t.size, frame: `file://${frame}`, url: t.url, pos: t.pos, zoom: t.zoom };
    const html = join(tmp, `t${i + 1}.html`);
    writeFileSync(
      html,
      template.replace(/\{\{(\w+)\}\}/g, (_, k) => String(fill[k])),
    );
    await page.goto(`file://${html}`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() => ["600 20px Archivo", "italic 20px 'Instrument Serif'", "500 20px 'IBM Plex Mono'"].every((f) => document.fonts.check(f)));
    if (!ok) throw new Error("webfonts did not load");
    const out = join(films, "thumbs", `p${i + 1}.webp`);
    await page.screenshot({ path: out, type: "webp", quality: 84 });
    console.log(out);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
