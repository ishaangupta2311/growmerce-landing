import type { Metadata } from "next";
import Link from "next/link";
import s from "../ember.module.css";
import o from "../options/options.module.css";

export const metadata: Metadata = { title: "Reel Light: pick a home" };

/* Round 4 index (docs/redesign/reel-light-brief.md): three company homes
   branching from Search Reel, the two tool pages they share, and the 3D
   mascot on its own. */
const HOMES = [
  { href: "/proto/ember/reel/a", tag: "A", name: "The counter", pitch: "One shopper, one store. Online, nobody's there, so Growmerce puts someone at the counter." },
  { href: "/proto/ember/reel/b", tag: "B", name: "The storyboard", pitch: "Five pinned frames on a sunlit light table. Each one comes to life as it reaches the middle." },
  { href: "/proto/ember/reel/c", tag: "C", name: "Reels", pitch: "Four short vertical videos in a row. Swipe them on a phone, scroll past them on a laptop." },
];

const MORE = [
  { href: "/proto/ember/reel/agent", tag: "Tool", name: "Growmerce Agent", pitch: "The flagship's own page: one shopper's visit, then the owner's side." },
  { href: "/proto/ember/reel/growsearch", tag: "Tool", name: "Growsearch", pitch: "Search Reel, relit: real searches, what you'll see, the price." },
  { href: "/proto/ember/reel/mascot", tag: "3D", name: "The mascot", pitch: "The plush toy as a live 3D model. Try its faces and moves." },
];

function Cards({ items }: { items: typeof HOMES }) {
  return (
    <ul className={o.list}>
      {items.map((x) => (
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
  );
}

export default function ReelIndex() {
  return (
    <section className={`${s.bone} ${o.page}`} data-em-tone="bone">
      <div className={s.wrap}>
        <p className={s.kicker}>Round 4 · Reel Light</p>
        <h1 className={o.title}>Pick a home.</h1>
        <Cards items={HOMES} />
        <p className={s.kicker} style={{ marginTop: 56 }}>
          Shared by all three
        </p>
        <Cards items={MORE} />
      </div>
    </section>
  );
}
