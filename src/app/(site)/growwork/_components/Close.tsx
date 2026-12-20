import { PLUSH, REEL, Sibling, Slate } from "../../_tools/bits";
import EarlyAccess from "../../_tools/EarlyAccess";
import Play from "../../_tools/Play";
import { CTA, SIBLING, SOURCE, TOOL } from "./copy";
import { Crew } from "./Hero";
import t from "../../_tools/tools.module.css";
import g from "../growwork.module.css";

/** The last frame: the ask, the crew rising into shot, then the sibling tool. */
export default function Close() {
  return (
    <Play className={`${t.end} ${g.end}`}>
      <div className={`${t.wrap} ${t.endIn}`}>
        <Slate>{TOOL}</Slate>
        <h2 className={`${t.h2} ${g.accent}`}>
          Save your team a <em>place</em>.
        </h2>
        <div className={t.ctas}>
          <EarlyAccess tool={TOOL} source={SOURCE}>
            {CTA}
          </EarlyAccess>
        </div>
        <Crew />
      </div>
      <div className={t.wrap}>
        <Sibling
          to={REEL.agent}
          name="Growmerce Agent"
          line={SIBLING}
          art={
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`${PLUSH}/p-front.webp`} alt="" loading="lazy" width={900} height={900} />
          }
        />
      </div>
    </Play>
  );
}
