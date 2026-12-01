import Link from "next/link";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import s from "../prism.module.css";
import { DemoButton } from "./DemoModal";
import { InstagramIcon, LinkedInIcon, XIcon } from "./icons";
import { href, SOCIAL, TOOLS_MENU } from "./nav";

const ICONS = { LinkedIn: LinkedInIcon, Instagram: InstagramIcon, X: XIcon } as const;

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.footerGrid}>
        <div className={s.footerBrand}>
          <Link href={href.home} className={s.brand} aria-label="Growmerce home">
            <GrowmerceMark />
            Growmerce
          </Link>
          <p className={s.footerLine}>An ecommerce AI studio. One tool live, more on the bench.</p>
          <div className={s.social}>
            {SOCIAL.map((x) => {
              const Icon = ICONS[x.name];
              return (
                <a key={x.name} href={x.href} target="_blank" rel="noopener noreferrer" className={s.socialBtn} aria-label={x.name}>
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>

        <div className={s.footerCol}>
          <h4>Growmerce</h4>
          <Link href={href.about} className={s.footerLink}>About</Link>
          <a href={href.blog} className={s.footerLink}>Blog</a>
          <a href={href.affiliates} className={s.footerLink}>Affiliates</a>
          <Link href={href.contact} className={s.footerLink}>Contact</Link>
        </div>

        <div className={s.footerCol}>
          <h4>
            <span className={s.dot} style={{ marginRight: 8, verticalAlign: "-1px" }} />
            Growsearch · live
          </h4>
          <Link href={href.growsearch} className={s.footerLink}>Overview</Link>
          <Link href={href.pricing} className={s.footerLink}>Pricing</Link>
          <a href={href.try} className={s.footerLink}>Try it on your store</a>
          <DemoButton source="footer" className={s.footerLink}>Demo store</DemoButton>
          <a href={href.help} className={s.footerLink}>Help centre</a>
        </div>

        <div className={s.footerCol}>
          <h4>Tools</h4>
          {TOOLS_MENU.filter((t) => t.status === "soon").map((t) => (
            <Link key={t.full} href={t.href} className={s.footerLink}>
              {t.full} <small>soon</small>
            </Link>
          ))}
        </div>

        <div className={s.footerCol}>
          <h4>Legal</h4>
          <a href={href.privacy} className={s.footerLink}>Privacy</a>
          <a href={href.terms} className={s.footerLink}>Terms</a>
        </div>
      </div>

      <div className={s.footerBottom}>
        <span>© 2026 Growmerce</span>
        <span>Shopify today · WooCommerce and BigCommerce next</span>
      </div>
    </footer>
  );
}
