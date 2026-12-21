import { PLUSH, Slate } from "../../_tools/bits";
import Play from "../../_tools/Play";
import EarlyAccess from "../../_tools/EarlyAccess";
import { END } from "./copy";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/** The last frame: the ask, the plush rising into shot, then the footer. */
export default function Close() {
  return (
    <Play className={`${t.end} ${a.end}`}>
      <div className={`${t.wrap} ${t.endIn}`}>
        <Slate>
          Growmerce Agent
        </Slate>
        <h2 className={t.h2}>{END.title}</h2>
        <div className={t.ctas}>
          <EarlyAccess tool="Growmerce Agent" source="agent-early-access" store>{END.cta}</EarlyAccess>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={a.endPlush} src={`${PLUSH}/close/closeup-happy.webp`} alt="" loading="lazy" width={720} height={1280} />
      </div>
    </Play>
  );
}
