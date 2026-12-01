import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Growmerce redesign: round 2" };

type Proto = {
  n: string;
  name: string;
  href: string;
  shot: string;
  line: string;
  tags: string[];
  dark?: boolean;
  pages: [string, string][];
};

const PAGES: [string, string][] = [
  ["", "Home"],
  ["/growsearch", "Growsearch"],
  ["/pricing", "Pricing"],
  ["/about", "About"],
];

const PROTOS: Proto[] = [
  {
    n: "01",
    name: "Lantern",
    href: "/proto/lantern",
    shot: "/proto/hub/lantern.webp",
    line: "A glass shopping bag lit from inside on deep indigo. The tools orbit it and dock in as you scroll.",
    tags: ["Night", "Glass 3D", "Light curtain"],
    dark: true,
    pages: PAGES,
  },
  {
    n: "02",
    name: "Daylight",
    href: "/proto/daylight",
    shot: "/proto/hub/daylight.webp",
    line: "White and calm. A hand holds the live search over silk that ripples with every keystroke.",
    tags: ["Light", "Silk 3D", "Photography"],
    pages: PAGES,
  },
  {
    n: "03",
    name: "Ember",
    href: "/proto/ember",
    shot: "/proto/hub/ember.webp",
    line: "A warm poster. Your own line set huge, and a ceramic G wrapped in a ribbon printed with the tools.",
    tags: ["Warm", "Ceramic 3D", "Editorial"],
    dark: true,
    pages: PAGES,
  },
  {
    n: "04",
    name: "Prism",
    href: "/proto/prism",
    shot: "/proto/hub/prism.webp",
    line: "A lavender glass bench. The shopping funnel as glass cylinders that fill, tools landing as cubes.",
    tags: ["Lavender", "Glass 3D", "Bento"],
    pages: PAGES,
  },
];

const CLASSIC_PAGES: [string, string][] = [
  ["", "Home"],
  ["/about", "About"],
  ["/pricing", "Pricing"],
  ["/solutions", "Solutions"],
  ["/compare", "Compare"],
  ["/growsearch", "Growsearch"],
];

export default function ProtoHub() {
  return (
    <main className="min-h-screen bg-[#EDECE8] px-5 py-14 text-[#141414] sm:px-10 lg:py-20">
      <div className="mx-auto max-w-[1320px]">
        <p className="font-mono text-[12px] tracking-[0.16em] text-[#6b6b6b] uppercase">growmerce.ai · redesign · round 2</p>
        <h1 className="mt-5 max-w-[18ch] text-[clamp(34px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.03em]">
          Four new directions, and today&apos;s site in new colours.
        </h1>
        <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.6] text-[#4b4b4b]">
          Each is a working site: home is Growmerce, Growsearch has its own page. Type into any search bar; best on a laptop for
          the 3D.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PROTOS.map((p) => (
            <article key={p.name} className={`group overflow-hidden rounded-[22px] ${p.dark ? "bg-[#121218] text-white" : "bg-white text-[#141414]"} shadow-[0_30px_60px_-40px_rgba(0,0,0,0.5)]`}>
              <Link href={p.href} className="relative block aspect-[16/10] overflow-hidden">
                <Image src={p.shot} alt={`${p.name}: first screen`} fill sizes="(min-width: 768px) 640px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]" />
              </Link>
              <div className="p-6 sm:p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-[30px] leading-none font-semibold tracking-[-0.02em]">
                    <span className="mr-3 font-mono text-[13px] font-normal opacity-50">{p.n}</span>
                    {p.name}
                  </h2>
                  <Link href={p.href} className={`rounded-full px-4 py-2 text-[14px] font-medium ${p.dark ? "bg-white text-[#121218]" : "bg-[#141414] text-white"}`}>
                    Open →
                  </Link>
                </div>
                <p className="mt-3 text-[15.5px] leading-[1.55] opacity-75">{p.line}</p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <ul className="flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <li key={t} className={`rounded-full border px-3 py-1 font-mono text-[11.5px] ${p.dark ? "border-white/15" : "border-black/10"}`}>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <ul className="flex gap-3 text-[13.5px]">
                    {p.pages.map(([path, label]) => (
                      <li key={label}>
                        <Link href={`${p.href}${path}`} className="underline decoration-1 underline-offset-4 opacity-70 hover:opacity-100">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>

        <article className="mt-6 grid overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-40px_rgba(0,0,0,0.5)] md:grid-cols-[1.1fr_1fr]">
          <Link href="/proto/classic" className="group relative block aspect-[16/10] overflow-hidden md:aspect-auto">
            <Image src="/proto/hub/classic.webp" alt="Today's site in the Terracotta & Teal palette" fill sizes="(min-width: 768px) 700px, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]" />
          </Link>
          <div className="p-6 sm:p-8">
            <p className="font-mono text-[13px] opacity-50">05</p>
            <h2 className="mt-2 text-[30px] leading-none font-semibold tracking-[-0.02em]">Today&apos;s site, new colours</h2>
            <p className="mt-3 text-[15.5px] leading-[1.55] text-[#4b4b4b]">
              The live pages exactly as they are, with a switcher at the bottom: Terracotta &amp; Teal, Marigold &amp; Plum,
              Vermilion &amp; Ink, or the current orange to compare.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                ["#C94E2A", "#176B6A", "Terracotta & Teal", "a"],
                ["#E0761F", "#7A2E5A", "Marigold & Plum", "b"],
                ["#CF3D28", "#1E2A44", "Vermilion & Ink", "c"],
              ].map(([c1, c2, n, id]) => (
                <Link key={id} href={`/proto/classic?palette=${id}`} className="flex items-center gap-2 rounded-full border border-black/10 px-3 py-1.5 text-[13px] hover:border-black/30">
                  <span className="flex -space-x-1">
                    <span className="size-3.5 rounded-full ring-2 ring-white" style={{ background: c1 }} />
                    <span className="size-3.5 rounded-full ring-2 ring-white" style={{ background: c2 }} />
                  </span>
                  {n}
                </Link>
              ))}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-black/10 pt-5 text-[13.5px]">
              {CLASSIC_PAGES.map(([path, label]) => (
                <li key={label}>
                  <Link href={`/proto/classic${path}`} className="underline decoration-1 underline-offset-4 opacity-70 hover:opacity-100">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <p className="mt-10 text-[13.5px] text-[#6b6b6b]">
          Round 1, archived:{" "}
          <Link href="/proto/shopfront" className="underline underline-offset-4">
            Shopfront
          </Link>{" "}
          ·{" "}
          <Link href="/proto/instrument" className="underline underline-offset-4">
            Instrument
          </Link>
          . The live site at <Link href="/" className="underline underline-offset-4">/</Link> is unchanged.
        </p>
      </div>
    </main>
  );
}
