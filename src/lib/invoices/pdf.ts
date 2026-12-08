import "server-only";

import puppeteer from "puppeteer-core";

import { executablePath } from "@/lib/chrome";

/**
 * HTML to PDF with this server's Chrome: the same browser the store preview
 * uses, which on Vercel is `@sparticuz/chromium` (see next.config.ts for why
 * its files are named there). One browser prints every document asked for.
 */

const PAGE_TIMEOUT_MS = 20_000;
const FONT_WAIT_MS = 5_000;

export class PdfUnavailableError extends Error {
  constructor() {
    super("This server has no Chrome to print invoices with.");
    this.name = "PdfUnavailableError";
  }
}

/** Each HTML document as a PDF, in order. Throws when Chrome cannot start or a page cannot print. */
export async function renderPdfs(documents: string[]): Promise<Uint8Array[]> {
  const executable = await executablePath();
  if (!executable) throw new PdfUnavailableError();

  let args = ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--no-first-run"];
  if (executable.includes("/tmp/") || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const { default: chromium } = await import("@sparticuz/chromium");
    args = [...new Set([...chromium.args, ...args])];
  }

  const browser = await puppeteer.launch({ executablePath: executable, headless: true, args, timeout: PAGE_TIMEOUT_MS, protocolTimeout: PAGE_TIMEOUT_MS * 2 });
  try {
    const page = await browser.newPage();
    const out: Uint8Array[] = [];
    for (const html of documents) {
      await page.setContent(html, { waitUntil: "load", timeout: PAGE_TIMEOUT_MS });
      /* The page loads nothing from the network (the font is embedded), but
         decoding the font is waited for, briefly, so the text prints in it. */
      await Promise.race([
        page.evaluate(() => document.fonts.ready.then(() => true)),
        new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
      ]).catch(() => {});
      out.push(await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, timeout: PAGE_TIMEOUT_MS }));
    }
    return out;
  } finally {
    await browser.close().catch(() => {});
  }
}
