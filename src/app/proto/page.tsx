import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Growmerce redesign: every home hero" };

/* Every home-page hero made during the redesign (Oct to Dec 2026), side by
   side, to compare with the one live today. Each link opens that design with
   only its hero; the rest of each prototype was removed in Dec 2026. */

type Hero = { name: string; href: string; dark?: boolean };
type Round = { title: string; when: string; heroes: Hero[] };

const ROUNDS: Round[] = [
  {
    title: "Reel Light",
    when: "Round 4 · Dec 2026",
    heroes: [
      { name: "Live today", href: "/" },
      { name: "A · Someone at the counter", href: "/proto/reel/a" },
      { name: "B · The storyboard", href: "/proto/reel/b" },
      { name: "C · Reels", href: "/proto/reel/c" },
    ],
  },
  {
    title: "Ember, rethought",
    when: "Round 3 · Nov 2026",
    heroes: [
      { name: "Ember v2", href: "/proto/ember/v2" },
      { name: "Ember v3", href: "/proto/ember/v3", dark: true },
      { name: "Ember v4 · The desk", href: "/proto/ember/v4" },
      { name: "Ember v5 · Posters", href: "/proto/ember/v5" },
    ],
  },
  {
    title: "Four looks",
    when: "Round 2 · Nov 2026",
    heroes: [
      { name: "Ember", href: "/proto/ember", dark: true },
      { name: "Lantern", href: "/proto/lantern", dark: true },
      { name: "Daylight", href: "/proto/daylight" },
      { name: "Prism", href: "/proto/prism" },
    ],
  },
  {
    title: "First tries",
    when: "Round 1 · Oct 2026",
    heroes: [
      { name: "Shopfront", href: "/proto/shopfront" },
      { name: "Instrument", href: "/proto/instrument" },
    ],
  },
];

const shot = (href: string) => `/proto/hub/${href === "/" ? "live" : href.replace("/proto/", "").replace("/", "-")}.webp`;

export default function HeroHub() {
  return (
    <main className="min-h-screen bg-[#EDECE8] px-5 py-14 text-[#141414] sm:px-10 lg:py-20">
      <div className="mx-auto max-w-[1320px]">
        <p className="font-mono text-[12px] tracking-[0.16em] text-[#6b6b6b] uppercase">growmerce.ai · redesign</p>
        <h1 className="mt-5 text-[clamp(34px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.03em]">Every home hero</h1>
        {ROUNDS.map((r) => (
          <section key={r.title} className="mt-16">
            <div className="flex items-baseline justify-between gap-4 border-b border-black/10 pb-3">
              <h2 className="text-[22px] font-semibold tracking-[-0.02em]">{r.title}</h2>
              <p className="font-mono text-[12px] tracking-[0.12em] text-[#6b6b6b] uppercase">{r.when}</p>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {r.heroes.map((h) => (
                <li key={h.href}>
                  <Link href={h.href} className="group block">
                    <span className={`relative block aspect-[16/10] overflow-hidden rounded-xl ${h.dark ? "bg-[#121218]" : "bg-white"} shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)]`}>
                      <Image src={shot(h.href)} alt={`${h.name}: first screen`} fill sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                    </span>
                    <span className="mt-3 block text-[15px] font-medium">{h.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="mt-16 text-[14px] text-[#6b6b6b]">
          Also here: the <Link href="/proto/mascot" className="underline underline-offset-4">3D mascot showcase</Link>.
        </p>
      </div>
    </main>
  );
}
