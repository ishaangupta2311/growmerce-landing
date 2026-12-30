import Link from "next/link";
import { reelHref } from "../_components/reel";
import Shot from "./Shot";
import a from "./home.module.css";

/** Scene 07, the last frame: the sun fills the screen and the assistant waves you in. */
export default function Close() {
  return (
    <section id="sc-end" className={a.end} data-em-tone="poster">
      <div className={a.endSun} aria-hidden />
      <Shot className={`${a.wrap} ${a.endIn} ${a.cut}`}>
        <p className={`${a.slate} ${a.slateOnHot}`}>
          <b>07</b>
          <span>Growmerce: Smarter E-Commerce Personalization</span>
        </p>
        <h2 className={a.endH}>
          Ready To Put Your <em>AI Staff</em> To Work?
        </h2>
        <div className={a.ctas}>
          <Link href={reelHref.agent} className={a.pill}>
            Meet Growmerce Agent
          </Link>
          <Link href={reelHref.growsearch} className={a.pillLight}>
            Try Growsearch
          </Link>
        </div>
        <div className={a.endMascot}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/r2/reel/plush/p-wave.webp" alt="The plush shop assistant, waving" width={900} height={900} loading="lazy" />
        </div>
      </Shot>
    </section>
  );
}
