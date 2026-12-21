"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import GrowmerceLogo from "@/components/proto/GrowmerceLogo";
import { useDemoModal } from "./DemoModal";
import { InstagramIcon, LinkedInIcon, RedditIcon, YouTubeIcon } from "./icons";
import { SOCIALS, TOOLS, href } from "./data";
import { REEL_TOOLS, isReel, reelHref } from "./reel";
import s from "./ember.module.css";

const ICONS = { LinkedIn: LinkedInIcon, Instagram: InstagramIcon, YouTube: YouTubeIcon, Reddit: RedditIcon } as const;

export default function Footer() {
  const { open } = useDemoModal();
  const pathname = usePathname();
  const reel = isReel(pathname);
  const reelHome = reelHref.home;
  const item = (label: string, to: string, external = false) => (
    <li>
      {external ? (
        <a href={to} className={s.footLink} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      ) : (
        <Link href={to} className={s.footLink}>
          {label}
        </Link>
      )}
    </li>
  );
  return (
    <footer className={s.footer} data-em-tone="ink" data-page-end>
      <div className={`${s.wrap} ${s.footIn}`}>
        <div className={s.footBrand}>
          <Link href={reel ? reelHome : href.home} className={s.brand} aria-label="Growmerce home">
            <GrowmerceLogo className={s.brandMark} />
          </Link>
          <p className={s.footLine}>{reel ? "An AI studio for online stores." : "An ecommerce AI studio. One tool live, more on the bench."}</p>
          <div className={s.social}>
            {SOCIALS.map((so) => {
              const Icon = ICONS[so.name];
              const placeholder = so.href === "#";
              return (
                <a
                  key={so.name}
                  href={so.href}
                  aria-label={so.name}
                  {...(placeholder ? { onClick: (e: React.MouseEvent) => e.preventDefault() } : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>
        {reel ? (
          <div className={s.footCols}>
            <div>
              <p className={s.footHead}>Growmerce</p>
              <ul className={s.footList}>
                {item("About", reelHref.about)}
                {item("Blog", reelHref.blog)}
                {item("Affiliates", reelHref.affiliates)}
                {item("Contact", reelHref.contact)}
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Tools</p>
              <ul className={s.footList}>
                {REEL_TOOLS.flatMap((t) =>
                  t.platforms.length
                    ? t.platforms.map((p) => ({ name: `${t.name} for ${p.name}`, href: p.href }))
                    : [{ name: t.name, href: t.href }],
                ).map((l) => (
                  <li key={l.name}>
                    <Link href={l.href} className={s.footLink}>
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Resources</p>
              <ul className={s.footList}>
                {item("Pricing", reelHref.pricing)}
                {item("Try it on your store", reelHref.try)}
                {item("Help centre", reelHref.help)}
                <li>
                  <Link href={reelHref.wooAccount} prefetch={false} className={s.footLink}>
                    WooCommerce account
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Legal</p>
              <ul className={s.footList}>
                {item("Privacy", reelHref.privacy)}
                {item("Terms", reelHref.terms)}
              </ul>
            </div>
          </div>
        ) : (
          <div className={s.footCols}>
            <div>
              <p className={s.footHead}>Growmerce</p>
              <ul className={s.footList}>
                {item("About", href.about)}
                {item("Blog", href.blog)}
                {item("Affiliates", href.affiliates)}
                {item("Contact", href.contact)}
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Growsearch</p>
              <ul className={s.footList}>
                {item("Overview", href.growsearch)}
                {item("Pricing", href.pricing)}
                {item("Try it on your store", href.try)}
                <li>
                  <button type="button" className={s.footLink} onClick={() => open("footer")}>
                    Demo store
                  </button>
                </li>
                {item("Help centre", href.help)}
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Tools</p>
              <ul className={s.footList}>
                {TOOLS.filter((t) => t.key !== "search").map((t) => (
                  <li key={t.key}>
                    <Link href={t.href} className={s.footLink}>
                      {t.name}
                      <span className={s.footSoon}>soon</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={s.footHead}>Legal</p>
              <ul className={s.footList}>
                {item("Privacy", href.privacy)}
                {item("Terms", href.terms)}
              </ul>
            </div>
          </div>
        )}
      </div>
      <div className={`${s.wrap} ${s.footBottom}`}>
        <span className={s.mono}>© 2026 Growmerce</span>
        {reel ? null : <span className={s.mono}>Prototype · concept 3 “Ember”</span>}
      </div>
    </footer>
  );
}
