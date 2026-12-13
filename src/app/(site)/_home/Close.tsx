import Link from "next/link";
import { reelHref } from "../_components/reel";
import { InstallPill, WooPill } from "../_components/ui";
import Shot from "./Shot";
import a from "./home.module.css";

/** Scene 05, the last frame: the sun fills the screen and the assistant waves you in. */
export default function Close() {
  return (
    <section id="sc-end" className={a.end} data-em-tone="poster">
      <div className={a.endSun} aria-hidden />
      <Shot className={`${a.wrap} ${a.endIn} ${a.cut}`}>
        <p className={`${a.slate} ${a.slateOnHot}`}>
          <b>05</b>
          <span>Growmerce · AI for online stores</span>
        </p>
        <h2 className={a.endH}>
          Put someone at <em>your</em> counter.
        </h2>
        <div className={a.ctas}>
          <Link href={reelHref.agent} className={a.pill}>
            See Growmerce Agent
          </Link>
          <InstallPill label="Growsearch for Shopify" />
          <WooPill label="Growsearch for WooCommerce" />
        </div>
        <div className={a.endMascot}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/r2/reel/plush/p-wave.webp" alt="The plush shop assistant, waving" width={900} height={900} loading="lazy" />
        </div>
      </Shot>
    </section>
  );
}
