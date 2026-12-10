import Link from "next/link";
import { ArrowIcon } from "../_components/icons";
import { serif } from "../_components/fonts";
import { PLUSH, REEL } from "../_tools/bits";
import t from "../_tools/tools.module.css";
import Guess from "./Guess";
import c from "./missing.module.css";

/* The site's 404 (rendered by src/app/not-found.tsx): the sun stands in for
   the zero, with the plush in it, puzzled. The words are the old site's. */
export default function NotFoundBody() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <section className={c.lost} data-em-tone="bone">
        <div className={`${t.wrap} ${c.in}`}>
          <p className={c.figure}>
            <span className={t.sr}>404</span>
            <span aria-hidden>4</span>
            <span className={c.zero} aria-hidden>
              {/* Lazy, though it's at the top: the not-found boundary rides along
                  with every page, and an eager image here is preloaded by all of them. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${PLUSH}/e-confused.webp`} alt="" width={900} height={900} loading="lazy" />
            </span>
            <span aria-hidden>4</span>
          </p>
          <h1 className={`${t.h2} ${c.h}`}>
            There is no page at this <em>address</em>.
          </h1>
          <p className={c.line}>The link may be out of date, or the address may have a typo in it.</p>
          <Guess />
          <div className={c.ways}>
            <Link href={REEL.home} className={t.cta}>
              Back to the home page
              <ArrowIcon />
            </Link>
            <Link href={REEL.agent} className={c.way}>
              Growmerce Agent
              <ArrowIcon />
            </Link>
            <Link href={REEL.growsearch} className={c.way}>
              Growsearch
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
