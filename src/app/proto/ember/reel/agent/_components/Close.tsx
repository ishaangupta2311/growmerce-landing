import { IMG } from "../../../_components/assets";
import { PLUSH, PillLink, REEL, Sibling, Slate, Status } from "../../_tools/bits";
import Play from "../../_tools/Play";
import { END, HERO } from "./copy";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/** The last frame: the ask, the plush rising into shot, then the sibling tool and the way home. */
export default function Close() {
  return (
    <Play className={`${t.end} ${a.end}`}>
      <div className={`${t.wrap} ${t.endIn}`}>
        <Slate rec>
          Growmerce Agent <Status>Launching soon</Status>
        </Slate>
        <h2 className={t.h2}>{END.title}</h2>
        <div className={t.ctas}>
          <PillLink href={REEL.earlyAccess}>{HERO.cta}</PillLink>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={a.endPlush} src={`${PLUSH}/close/closeup-happy.webp`} alt="" loading="lazy" width={720} height={1280} />
      </div>
      <div className={t.wrap}>
        <Sibling
          to={REEL.growsearch}
          name="Growsearch"
          status="Live"
          live
          line="The search bar that gets what shoppers mean."
          art={
            // eslint-disable-next-line @next/next/no-img-element
            <img src={IMG.icons.search} alt="" loading="lazy" width={384} height={384} />
          }
        />
      </div>
    </Play>
  );
}
