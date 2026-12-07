import type { Metadata } from "next";
import Link from "next/link";
import s from "../../../(site)/_components/ember.module.css";
import o from "./options.module.css";

export const metadata: Metadata = { title: "Home page options" };

/* A plain index of the home page mockups, so the owner can open each and pick. */
const OPTIONS = [
  { href: "/", tag: "New", name: "Reel Light (round 4)", pitch: "Search Reel's flow in Clear story's colours. A company home, a page per tool, the 3D mascot." },
  { href: "/proto/ember", tag: "Current", name: "Ember home", pitch: "The home as it is today: the 3D G, the tools row and the install steps." },
  { href: "/proto/ember/v2", tag: "A", name: "Clear story", pitch: "The problem, then Growsearch, then what you see, set-up and price. Balanced and calm." },
  { href: "/proto/ember/v3", tag: "B", name: "Search Reel", pitch: "Told from the shopper's side: a dark, cinematic film of real searches, scene by scene." },
  { href: "/proto/ember/v4", tag: "C", name: "Paper Desk", pitch: "Told from the owner's side: warm paper, serif headlines, the product shown as documents." },
  { href: "/proto/ember/v5", tag: "D", name: "Paste-Up", pitch: "Brand first: five bold colour posters stacking over each other, giant type, very few words." },
];

export default function Options() {
  return (
    <section className={`${s.bone} ${o.page}`} data-em-tone="bone">
      <div className={s.wrap}>
        <p className={s.kicker}>Home page</p>
        <h1 className={o.title}>Pick a direction.</h1>
        <ul className={o.list}>
          {OPTIONS.map((x) => (
            <li key={x.href}>
              <Link href={x.href} className={o.card}>
                <span className={o.tag}>{x.tag}</span>
                <span className={o.name}>{x.name}</span>
                <span className={o.pitch}>{x.pitch}</span>
                <span className={o.go} aria-hidden>
                  Open →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
