import Link from "next/link";
import { Wordmark } from "./Nav";
import { DemoButton } from "./DemoModal";
import { Instagram, LinkedIn, XMark } from "./icons";
import { href, SOCIAL } from "./links";
import styles from "../daylight.module.css";

type L = { label: string; to?: string; demo?: boolean; soon?: boolean };

const COLUMNS: { title: string; links: L[] }[] = [
  {
    title: "Growmerce",
    links: [
      { label: "About", to: href.about },
      { label: "Blog", to: href.blog },
      { label: "Affiliates", to: href.affiliates },
      { label: "Contact", to: href.contact },
    ],
  },
  {
    title: "Growsearch",
    links: [
      { label: "Overview", to: href.growsearch },
      { label: "Pricing", to: href.pricing },
      { label: "Try it on your store", to: href.try },
      { label: "Demo store", demo: true },
      { label: "Help centre", to: href.help },
    ],
  },
  {
    title: "Tools",
    links: [
      { label: "Assistant", soon: true },
      { label: "Analytics", soon: true },
      { label: "Voice", soon: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", to: href.privacy },
      { label: "Terms", to: href.terms },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link href={href.home} aria-label="Growmerce home">
              <Wordmark />
            </Link>
            <p className={styles.small} style={{ marginTop: 16, maxWidth: 260 }}>
              An ecommerce AI studio. One tool live, more on the bench.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className={styles.footerCol}>
              <p>{col.title}</p>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.demo ? (
                      <DemoButton source="footer">{l.label}</DemoButton>
                    ) : l.soon ? (
                      <span className={styles.soon}>
                        {l.label}
                        <small>soon</small>
                      </span>
                    ) : (
                      <Link href={l.to!}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 Growmerce</p>
          <div className={styles.social}>
            <a href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Growmerce on LinkedIn">
              <LinkedIn />
            </a>
            <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="Growmerce on Instagram">
              <Instagram />
            </a>
            <a href={SOCIAL.x} target="_blank" rel="noopener noreferrer" aria-label="Growmerce on X">
              <XMark />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
