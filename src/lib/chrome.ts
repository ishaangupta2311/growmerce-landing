import { existsSync } from "node:fs";

/**
 * Where this server's Chrome is: shared by the store preview's screenshots
 * (src/lib/preview/screenshot.ts) and the invoice PDFs (src/lib/invoices/pdf.ts).
 */

/* Well-known locations, in the order a developer machine is likely to have them. */
const MAC_CANDIDATES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
];

const LINUX_CANDIDATES = [
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/snap/bin/chromium",
];

/* The *promise*, not the path. Caching only the finished answer let two cold
   requests both miss the cache and both enter `@sparticuz/chromium`, which
   unpacks a ~100 MB binary into /tmp — so the second one could hand back a path
   to a half-written executable and exec it. Storing the in-flight promise makes
   the extraction happen once and everyone wait for the same one. */
let resolvedExecutable: Promise<string | null> | null = null;

/**
 * `CHROME_PATH` wins, then a real browser on this machine, then the serverless
 * bundle. The last one unpacks on first use, which is fine on Lambda and a waste
 * on a laptop that already has Chrome — hence the order.
 */
export function executablePath(): Promise<string | null> {
  resolvedExecutable ??= (async () => {
    const fromEnv = process.env.CHROME_PATH?.trim();
    if (fromEnv && existsSync(fromEnv)) return fromEnv;

    const local = (process.platform === "darwin" ? MAC_CANDIDATES : LINUX_CANDIDATES).find((path) =>
      existsSync(path),
    );
    if (local) return local;

    /* Serverless. This is the branch that runs in production and the one we
       cannot watch, so it says which path it took either way — a preview that
       silently degrades to "stylesheet colours, no screenshot" on every store
       looks identical to a store that blocked us, and the two need completely
       different fixes. `@sparticuz/chromium` reads its ~100 MB binary out of
       .br files in its own bin/ by computed path, which is exactly the shape
       of dependency a static file tracer can miss, so "the package imported
       but the binary is not on disk" is a real and otherwise invisible
       outcome. */
    try {
      const { default: chromium } = await import("@sparticuz/chromium");
      const path = await chromium.executablePath();
      if (!path || !existsSync(path)) {
        console.warn(
          `[chrome] @sparticuz/chromium resolved to ${path ?? "nothing"}, which is not on disk — ` +
            "the browser binary was not deployed with the function.",
        );
        return null;
      }
      console.info(`[chrome] using the serverless Chromium at ${path}`);
      return path;
    } catch (err) {
      console.warn(
        "[chrome] no Chrome available:",
        err instanceof Error ? err.message : err,
      );
      return null;
    }
  })();
  return resolvedExecutable;
}
