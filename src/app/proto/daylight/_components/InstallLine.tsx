import Image from "next/image";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { Bag } from "./icons";
import Reveal from "./Reveal";
import base from "../daylight.module.css";
import styles from "../home.module.css";

const PLATFORMS = [
  { name: "Shopify", src: "/img/logos/shopify-bag.svg", live: true },
  { name: "WooCommerce", src: "/img/logos/woo-bubble.svg", live: false },
  { name: "BigCommerce", src: "/img/logos/logo-bigcommerce.svg", live: false },
];

/** Section 5: the install line. One badge, three marks; the marks' dots say live or next. */
export default function InstallLine() {
  return (
    <Reveal as="section" className={base.wrap} aria-label="Where Growsearch runs">
      <div className={styles.install}>
        <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={styles.badge}>
          <Bag />
          <span>
            <small>Live on the</small>
            <b>Shopify App Store</b>
          </span>
        </a>
        <div className={styles.platforms}>
          {PLATFORMS.map((p) => (
            <span key={p.name} className={`${styles.platform} ${p.live ? styles.on : ""}`} aria-label={`${p.name}: ${p.live ? "live" : "next"}`}>
              <Image src={p.src} alt="" width={22} height={22} unoptimized />
              <i className={`${base.dot} ${p.live ? base.dotLive : ""}`} />
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
