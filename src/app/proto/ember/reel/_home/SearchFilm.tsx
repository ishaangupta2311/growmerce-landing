"use client";

import Link from "next/link";
import { IMG } from "../../_components/assets";
import { ArrowIcon } from "../../_components/icons";
import { LINKS, SEARCH_FILM as F } from "./copy";
import Player, { type FilmSource } from "./Film";
import { CHAPTERS, Screen } from "./search-film";
import Shot from "./Shot";
import Slate from "./Slate";
import a from "./home.module.css";

/* The film itself lives in ./search-film: seven problems an ordinary store
   search has, in a store with a look of its own. */
const FILM: FilmSource = { kind: "rendered", chapters: CHAPTERS, Screen };

/* What drifts across each problem's card. */
const GHOSTS = ["Search…", "cofee", "say it", "ask?", "+ cart", "blog", "who?"];

/**
 * Scene 02: Growsearch, by way of the problems it is for. The film runs
 * seven of them in an ordinary store's search (see search-film/README.md)
 * and stops there. The search that gets it is on Growsearch's page.
 */
export default function SearchFilm() {
  return (
    <section id="sc-search" className={`${a.search} ${a.pfilm}`} data-em-tone="bone">
      <div className={`${a.wrap} ${a.filmIn}`}>
        <Shot className={`${a.filmCopy} ${a.cut}`}>
          <Slate n="02">Why it exists</Slate>
          <div className={a.tool}>
            <span className={a.toolIcon} data-kind="search">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={IMG.icons.search} alt="" width={384} height={384} loading="lazy" />
            </span>
            <div>
              <h2>{F.name}</h2>
              <p className={a.tagLive}>{F.status}</p>
            </div>
          </div>
          <p className={a.problem}>
            Shoppers search. Your store doesn’t <em>get</em> it.
          </p>
          <div className={a.ctas}>
            <Link href={LINKS.growsearch} className={a.pill}>
              {F.cta}
              <ArrowIcon />
            </Link>
          </div>
        </Shot>

        {/* The case file: the player as a sheet of paper with an ink edge, and a lens laid on its corner. */}
        <div className={a.fileStage}>
          <Player
            className={a.filePlayer}
            film={FILM}
            ghosts={GHOSTS}
            alt="A short film of seven problems with an ordinary store search: a grey search box that doesn’t match the store; typos, budgets and “not white” misread; no way to just say what you want; a chatbot that can’t filter or sort; no Add to cart in the results; blog posts search never reads; and an owner who can’t see what anyone searched."
          />
          <i className={a.lens} aria-hidden />
        </div>
      </div>
    </section>
  );
}
