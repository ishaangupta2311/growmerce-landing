import Link from "next/link";
import { IMG } from "../../../_components/assets";
import { ArrowIcon } from "../../../_components/icons";
import { LINKS } from "./copy";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "../a.module.css";

/**
 * Scene 04, the cut to who made it. The credits: one studio, and its cast of
 * two, each a door to its own page. A third chair is left empty.
 */
export default function Studio() {
  return (
    <section id="sc-studio" className={a.studio} data-em-tone="bone">
      <div className={`${a.wrap} ${a.studioIn}`}>
        <Shot className={`${a.studioCopy} ${a.cut}`}>
          <Slate n="04">Made by Growmerce</Slate>
          <h2 className={a.h2}>
            We build the <em>staff.</em> You keep the shop.
          </h2>
          <p className={a.body}>An AI studio for online stores. On Shopify today.</p>
        </Shot>
        <Shot className={a.credits}>
          <Link href={LINKS.agent} className={`${a.credit} ${a.creditAgent}`}>
            <span className={a.creditArt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/r2/reel/plush/p-wave.webp" alt="" width={900} height={900} loading="lazy" />
            </span>
            <span className={a.creditRole}>The one who talks</span>
            <span className={a.creditName}>Growmerce Agent</span>
            <span className={a.creditFoot}>
              <span className={a.tag}>Launching soon</span>
              <ArrowIcon />
            </span>
          </Link>
          <Link href={LINKS.growsearch} className={`${a.credit} ${a.creditSearch}`}>
            <span className={a.creditArt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.icons.search.replace("-384", "")} alt="" width={1254} height={1254} loading="lazy" />
            </span>
            <span className={a.creditRole}>The one who finds</span>
            <span className={a.creditName}>Growsearch</span>
            <span className={a.creditFoot}>
              <span className={a.tagLive}>Live</span>
              <ArrowIcon />
            </span>
          </Link>
          <div className={`${a.credit} ${a.creditNext}`}>
            <span className={a.creditRole}>Next</span>
            <span className={a.creditName}>More on the way</span>
          </div>
        </Shot>
      </div>
    </section>
  );
}
