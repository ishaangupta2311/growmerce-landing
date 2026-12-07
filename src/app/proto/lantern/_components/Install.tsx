import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { productImage } from "@/components/proto/catalog";
import { search } from "@/components/proto/search-engine";
import { HandPhone } from "./PhoneFrame";
import Reveal from "./Reveal";
import { ArrowIcon, LensIcon } from "./icons";
import s from "./gs.module.css";

/* Section 5: the badge, three steps, three platforms, and the bar wearing a
   store's own clothes on a phone in a hand. */

const STEPS = ["Install from the App Store", "It matches your theme", "Go live"];
/* Marks only: the name is typed beside them. */
const PLATFORMS = [
  { name: "Shopify", logo: "/img/logos/shopify-bag.svg", live: true },
  { name: "WooCommerce", logo: "/img/logos/woo-bubble.svg", live: false },
  { name: "BigCommerce", logo: "/img/logos/logo-bigcommerce.svg", live: false },
];
const LINEN = search("linen shirt but not white");

/* A store that is not ours: cream, forest green, soft corners. */
function StoreScreen() {
  return (
    <div className={s.theme}>
      <div className={s.tTop}>
        <i style={{ width: 54 }} />
        <span>
          <i style={{ width: 18 }} />
          <i style={{ width: 18 }} />
        </span>
      </div>
      <div className={s.tBanner} />
      <div className={s.tBar}>
        <LensIcon strokeWidth={2.2} />
        {LINEN.query}
        <span className={s.tGo}>
          <ArrowIcon strokeWidth={2.6} />
        </span>
      </div>
      <div className={s.tChips}>
        {LINEN.chips.map((c) => (
          <span key={c.label}>{c.label}</span>
        ))}
      </div>
      <div className={s.tGrid}>
        {LINEN.products.slice(0, 4).map((p) => (
          <div key={p.id} className={s.tTile}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={productImage(p.id)} alt="" loading="lazy" />
            <i />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Install() {
  return (
    <section className={`ln-paper ${s.section}`} aria-labelledby="install-title">
      <div className={`ln-wrap ${s.install}`}>
        <div>
          <Reveal>
            <h2 id="install-title" className="ln-h2">
              In your theme&apos;s clothes, in minutes.
            </h2>
            <p className="ln-body mt-5 max-w-[46ch]">Matches your fonts, colours and corners.</p>
          </Reveal>
          <Reveal delay={120} className="mt-8">
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className={s.badge}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/logos/shopify-bag.svg" alt="" />
              <span>
                <small>Available on the</small>
                <b>Shopify App Store</b>
              </span>
            </a>
            <div className={s.steps}>
              {STEPS.map((t, i) => (
                <div key={t} className={`ln-glass ${s.step}`}>
                  <span className={s.stepN}>{`0${i + 1}`}</span>
                  {t}
                </div>
              ))}
            </div>
            <div className={s.platforms}>
              {PLATFORMS.map((p) => (
                <span key={p.name} className={`ln-glass ${s.platform} ${p.live ? "" : s.off}`}>
                  <i className={`ln-dot ${p.live ? "" : "ln-dot-off"}`} aria-hidden />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.logo} alt="" />
                  {p.name}
                  <span className={`ln-status ${p.live ? "is-live" : ""}`}>{p.live ? "live" : "soon"}</span>
                </span>
              ))}
            </div>
          </Reveal>
        </div>
        <Reveal className={s.hand} delay={200}>
          <HandPhone width={600}>
            <StoreScreen />
          </HandPhone>
        </Reveal>
      </div>
    </section>
  );
}
