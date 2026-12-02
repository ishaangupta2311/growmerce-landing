import { storeSerif } from "./fonts";
import { SCENES } from "./scenes";
import s from "./film.module.css";

/**
 * What is in the browser for one beat of the Growsearch problem film: the
 * page only (no player chrome, no subtitles, no progress bar, no pointer).
 *
 * It fills its parent. Everything inside is sized in em off the box's own
 * width, so it is the same picture at any size; under 520px wide it switches
 * to a phone layout. Motion inside a beat is CSS, timed from the moment the
 * beat mounts (each beat is keyed, so it starts from zero), and it is
 * written so that the rule's own values are the finished frame: with reduced
 * motion, or frozen, a beat is still a complete picture.
 */
export function Screen({
  chapter,
  beat,
  live,
}: {
  chapter: number;
  beat: number;
  live: boolean;
}) {
  const scenes = SCENES[chapter] ?? SCENES[0];
  const Scene = scenes[beat] ?? scenes[0];
  return (
    <div
      className={`${storeSerif.variable} ${s.root}`}
      data-live={live ? "on" : "off"}
      data-chapter={chapter}
      data-beat={beat}
    >
      <div key={`${chapter}-${beat}`} className={s.stage}>
        <Scene />
      </div>
    </div>
  );
}
