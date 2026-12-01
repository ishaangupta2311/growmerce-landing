import Link from "next/link";
import { href } from "../../../_components/data";
import { InstallPill } from "../../../_components/ui";
import Shot from "./Shot";
import a from "../a.module.css";

/** Scene 05, the last frame: the sun fills the screen and the assistant waves you in. */
export default function Close() {
  return (
    <section id="sc-end" className={a.end} data-em-tone="poster">
      <div className={a.endSun} aria-hidden />
      <Shot className={`${a.wrap} ${a.endIn} ${a.cut}`}>
        <p className={`${a.slate} ${a.slateOnHot}`}>
          <i className={a.rec} aria-hidden />
          <b>05</b>
          <span>Growmerce · AI for online stores</span>
        </p>
        <h2 className={a.endH}>
          Put someone at <em>your</em> counter.
        </h2>
        <div className={a.ctas}>
          <Link href={href.contact} className={a.pill}>
            Get early access
          </Link>
          <InstallPill label="Get Growsearch" />
        </div>
        <div className={a.endMascot}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/r2/reel/plush/p-wave.webp" alt="The plush shop assistant, waving" width={900} height={900} loading="lazy" />
        </div>
      </Shot>
    </section>
  );
}
