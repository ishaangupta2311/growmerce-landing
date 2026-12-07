import Link from "next/link";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { ASSETS } from "./assets";
import { DemoButton } from "./DemoModal";
import { InstagramIcon, LinkedInIcon, XIcon } from "./icons";
import { href, SOCIAL, TOOLS } from "./routes";
import { Label } from "./ui";

const link = "text-[14px] text-(--mist) transition-colors hover:text-(--ice)";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/8 bg-(--ink)">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px] bg-[radial-gradient(700px_320px_at_50%_100%,rgba(79,107,255,0.16),transparent_70%)]" aria-hidden />
      {ASSETS.ornament ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ASSETS.ornament}
          alt=""
          aria-hidden
          className="pointer-events-none absolute right-[-40px] bottom-[-10px] hidden w-[520px] max-w-[40vw] opacity-45 [mask-image:linear-gradient(90deg,transparent,#000_55%)] xl:block"
        />
      ) : null}
      <div className="ln-wrap relative pt-16 pb-10">
        <div className="grid grid-cols-2 gap-12 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="col-span-2 lg:col-span-1">
            <span className="inline-flex items-center gap-3">
              <GrowmerceMark className="size-8 text-(--ice) [filter:drop-shadow(0_0_14px_rgba(143,164,255,0.75))]" />
              <span className="text-[19px] font-semibold tracking-[-0.01em]">Growmerce</span>
            </span>
            <p className="mt-5 max-w-[30ch] text-[14.5px] leading-relaxed text-(--mist)">An ecommerce AI studio. One tool live, more on the bench.</p>
            <div className="mt-6 flex gap-2">
              {[
                ["LinkedIn", SOCIAL.linkedin, LinkedInIcon],
                ["Instagram", SOCIAL.instagram, InstagramIcon],
                ["X", SOCIAL.x, XIcon],
              ].map(([name, to, Icon]) => {
                const I = Icon as typeof LinkedInIcon;
                return (
                  <a
                    key={name as string}
                    href={to as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name as string}
                    className="grid size-10 place-items-center rounded-full border border-white/12 bg-white/5 text-(--mist) transition-colors hover:border-white/25 hover:text-(--ice)"
                  >
                    <I className="size-[18px]" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <Label>Growmerce</Label>
            <ul className="mt-5 grid gap-3">
              <li><Link href={href.about} className={link}>About</Link></li>
              <li><Link href={href.blog} className={link}>Blog</Link></li>
              <li><Link href={href.affiliates} className={link}>Affiliates</Link></li>
              <li><Link href={href.contact} className={link}>Contact</Link></li>
            </ul>
          </div>
          <div>
            <Label dot>Growsearch · live</Label>
            <ul className="mt-5 grid gap-3">
              <li><Link href={href.growsearch} className={link}>Overview</Link></li>
              <li><Link href={href.pricing} className={link}>Pricing</Link></li>
              <li><Link href={href.try} className={link}>Try it on your store</Link></li>
              <li><DemoButton source="footer" className={`${link} cursor-pointer`} /></li>
              <li><Link href={href.help} className={link}>Help centre</Link></li>
            </ul>
          </div>
          <div>
            <Label>Tools</Label>
            <ul className="mt-5 grid gap-3">
              {TOOLS.filter((t) => t.status === "soon").map((t) => (
                <li key={t.key}>
                  <Link href={t.href} className={link}>
                    {t.name} <span className="text-(--mist-2)">· soon</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Label>Legal</Label>
            <ul className="mt-5 grid gap-3">
              <li><Link href={href.privacy} className={link}>Privacy</Link></li>
              <li><Link href={href.terms} className={link}>Terms</Link></li>
            </ul>
          </div>
        </div>
        {/* One line, on the left: the bag ornament owns the right-hand corner. */}
        <div className="mt-14 border-t border-white/8 pt-6">
          <p className="ln-mono text-[12px] text-(--mist-2)">© 2026 Growmerce · Prototype, concept 1 “Lantern”</p>
        </div>
      </div>
    </footer>
  );
}
