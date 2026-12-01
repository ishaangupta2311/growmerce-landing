import { PLUSH, MadeBy, PillLink, REEL, Slate, Status } from "../../_tools/bits";
import Mascot3D from "../../_tools/Mascot3D";
import Play from "../../_tools/Play";
import { ASKS, HERO, SCENES } from "./copy";
import { Pill, Said } from "./widget";
import t from "../../_tools/tools.module.css";
import a from "../agent.module.css";

/**
 * The opening shot: daylight, a low orange sun, and the assistant itself
 * standing in it, with the pill a shopper taps and the first thing they say.
 */
export default function Hero() {
  return (
    <Play className={`${t.hero} ${a.hero}`}>
      <div className={t.heroLight} aria-hidden />
      <div className={t.heroIn}>
        <div className={t.heroCopy}>
          <Slate rec>
            Growmerce Agent <Status>Launching soon</Status>
          </Slate>
          <h1 className={t.h1}>
            The shop assistant shoppers <em>talk to.</em>
          </h1>
          <p className={t.lede}>{HERO.line}</p>
          <div className={t.ctas}>
            <PillLink href={REEL.earlyAccess}>{HERO.cta}</PillLink>
          </div>
        </div>
        <div className={a.heroShot}>
          <div className={a.heroStage}>
            <i className={t.finder} aria-hidden />
            <span className={t.finderTag} aria-hidden>
              <i className={t.rec} />
              Rec
            </span>
            <i className={a.sun} aria-hidden />
            {/* MASCOT-3D SLOT, filled: the real-time plush stands in the .heroPlush box (square, feet on the
                sun's lower third). It waves when it arrives; the waving photo holds the place until then. */}
            <Mascot3D className={a.heroPlush} still={`${PLUSH}/p-wave.webp`} alt="The Growmerce Agent mascot: a small white plush shop wearing a headset, waving" greet expression="happy" eager />
            <i className={a.heroShadow} aria-hidden />
            <Said text={ASKS.need} className={a.heroSaid} />
            <Pill mode="idle" className={a.heroPill} />
          </div>
        </div>
      </div>
      <div className={t.heroFoot}>
        <a href={`#${SCENES.tap.id}`} className={t.cue}>
          <span>{HERO.cue}</span>
          <i aria-hidden>↓</i>
        </a>
        <MadeBy />
      </div>
    </Play>
  );
}
