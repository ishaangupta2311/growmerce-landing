import "server-only";

import { parse, type HTMLElement, type Node } from "node-html-parser";

export type Section = { id: string; title: string };

/**
 * A post's HTML, laid out for the article page.
 *
 * The editor's output is flat: an image is a bare `<img>` between paragraphs
 * with its caption as an italic paragraph after it, spacing is done with
 * empty paragraphs, a highlighted note is a table of one cell, and a table
 * carries pixel widths from the desk it was written at. Styling that as it
 * comes means guessing in CSS (which paragraph is a caption?) and tables that
 * push a phone's page sideways. So the structure is put right here instead,
 * and the stylesheet (blog.module.css, `.prose`) styles what things are:
 *
 * - every `<h2>` gets an id, and the list of them is the article's rail;
 * - an image becomes a `<figure>`, and an all-italic paragraph straight after
 *   it its `<figcaption>`;
 * - paragraphs and headings with nothing in them go (the stylesheet owns the
 *   spacing);
 * - a one-cell table becomes an `<aside>`;
 * - any other table loses its pixel widths and sits in a frame that scrolls
 *   sideways on its own, with its heading row marked;
 * - `text-align: justify` goes: justified text on a phone is mostly gaps;
 * - a link around nothing but a space goes: it would show as a stray
 *   underline.
 *
 * The HTML has been through the sanitiser (src/lib/blog/sanitize.ts) before
 * it gets here. This only moves what is there and adds fixed markup of its
 * own; no text or attribute value from the post is ever put anywhere new. If
 * the HTML cannot be read, it is returned as it came.
 */
export function prepareArticle(html: string): { html: string; sections: Section[] } {
  try {
    const root = parse(html, { comment: false });
    dropJustify(root);
    dropEmpty(root);
    dropBlankLinks(root);
    figures(root);
    tables(root);
    const sections = headings(root);
    return { html: root.toString(), sections };
  } catch {
    return { html, sections: [] };
  }
}

const ELEMENT = 1;
const isElement = (node: Node | null | undefined): node is HTMLElement => node?.nodeType === ELEMENT;
const tag = (el: HTMLElement) => el.rawTagName?.toLowerCase() ?? "";
/** Text with nothing visible in it: spaces, line breaks, non-breaking spaces. */
const blank = (text: string) => text.replace(/[\s ]/g, "") === "";

/** A fixed, empty element of our own to move things into. */
function make(markup: string): HTMLElement {
  return parse(markup).firstChild as HTMLElement;
}

function dropJustify(root: HTMLElement) {
  for (const el of root.querySelectorAll("[style]")) {
    if (/^\s*text-align\s*:\s*justify\s*;?\s*$/i.test(el.getAttribute("style") ?? "")) el.removeAttribute("style");
  }
}

function dropEmpty(root: HTMLElement) {
  for (const el of root.querySelectorAll("p, h2, h3, h4")) {
    if (blank(el.text) && !el.querySelector("img")) el.remove();
  }
}

/** The editor leaves these behind when the linked words are deleted. */
function dropBlankLinks(root: HTMLElement) {
  for (const a of root.querySelectorAll("a")) {
    if (blank(a.text) && !a.querySelector("img")) a.replaceWith(a.text ? " " : "");
  }
}

/** The next element after `el`, if only blank text lies between them. */
function following(el: HTMLElement): HTMLElement | null {
  const siblings = el.parentNode?.childNodes ?? [];
  for (const node of siblings.slice(siblings.indexOf(el) + 1)) {
    if (isElement(node)) return node;
    if (!blank(node.text)) return null;
  }
  return null;
}

/** Whether every word of a paragraph is in italics: how the editor's captions are written. */
function allItalic(p: HTMLElement): boolean {
  const italic = (node: Node): boolean => {
    if (!isElement(node)) return blank(node.text);
    if (tag(node) === "em") return true;
    return tag(node) === "strong" && node.childNodes.every(italic);
  };
  return !blank(p.text) && p.childNodes.every(italic);
}

function figures(root: HTMLElement) {
  for (const child of [...root.childNodes]) {
    if (!isElement(child)) continue;
    /* A block image, or a paragraph holding nothing but one. */
    const lone = tag(child) === "p" && blank(child.text) && child.querySelectorAll("img").length === 1;
    if (tag(child) !== "img" && !lone) continue;
    const img = tag(child) === "img" ? child : child.querySelector("img")!;
    /* An image that is a link stays one: its link goes into the figure with it. */
    const link = img.parentNode;
    const moved = link !== child && isElement(link) && tag(link) === "a" && blank(link.text) ? link : img;

    const figure = make("<figure></figure>");
    child.replaceWith(figure);
    figure.appendChild(moved);

    const next = following(figure);
    if (next && tag(next) === "p" && allItalic(next)) {
      const caption = make("<figcaption></figcaption>");
      for (const node of [...next.childNodes]) caption.appendChild(node);
      next.remove();
      figure.appendChild(caption);
    }
  }
  /* The cover is the only image at the top of the page; the rest can wait. */
  for (const img of root.querySelectorAll("img")) {
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
  }
}

function tables(root: HTMLElement) {
  for (const table of root.querySelectorAll("table")) {
    if (table.parentNode !== root) continue;
    const rows = table.querySelectorAll("tr");
    const cells = table.querySelectorAll("td, th");

    /* One cell: not a table but a note set apart from the text. */
    if (cells.length === 1) {
      const note = make("<aside></aside>");
      for (const node of [...cells[0].childNodes]) note.appendChild(node);
      table.replaceWith(note);
      continue;
    }

    table.removeAttribute("style");
    for (const col of table.querySelectorAll("col")) col.removeAttribute("style");

    /* The editor's heading row is usually plain cells in bold. */
    const first = rows[0]?.querySelectorAll("td, th") ?? [];
    const bold = (cell: HTMLElement) => {
      const strong = cell.querySelectorAll("strong");
      return tag(cell) === "th" || (strong.length > 0 && strong.map((s) => s.text).join("").trim() === cell.text.trim());
    };
    if (rows.length > 1 && first.length > 0 && first.every(bold)) rows[0].setAttribute("data-head", "");

    /* `--cols` lets the stylesheet keep each column wide enough to read. */
    const frame = make(`<div data-table style="--cols:${Math.min(first.length || 1, 12)}" tabindex="0"></div>`);
    table.replaceWith(frame);
    frame.appendChild(table);
  }
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/, "");
}

function headings(root: HTMLElement): Section[] {
  const sections: Section[] = [];
  /* The page's own heading below the article. */
  const used = new Set<string>(["more-from-the-blog"]);
  for (const child of root.childNodes) {
    if (!isElement(child) || tag(child) !== "h2") continue;
    const title = child.text.replace(/\s+/g, " ").trim();
    if (!title) continue;
    const base = slug(title) || "section";
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    child.setAttribute("id", id);
    /* The rail's links move focus here, so Tab goes on from the part read. */
    child.setAttribute("tabindex", "-1");
    sections.push({ id, title });
  }
  return sections;
}
