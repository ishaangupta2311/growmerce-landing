import { ASSETS } from "./assets";
import Reveal from "./Reveal";
import s from "./home.module.css";

/* Section 4: one dashed arc through three nodes; a glass sparkle rides it and
   the arc draws itself as the section enters. */

const STEPS = ["Install from the App Store", "It matches your theme", "Go live"];
/* Up from the first node, over the second at the top of the arc, down to the third. */
const D = "M 156 150 Q 600 -30 1044 150";
const NODES: [number, number][] = [
  [156, 150],
  [600, 60],
  [1044, 150],
];
const STAR = "M12 1.5c.6 5.3 3.2 8.4 10.5 10.5C15.2 14.1 12.6 17.2 12 22.5c-.6-5.3-3.2-8.4-10.5-10.5C8.8 9.9 11.4 6.8 12 1.5Z";

export default function LiveInMinutes() {
  return (
    <section className={`ln-paper ${s.section}`} aria-labelledby="live-title">
      <div className="ln-wrap">
        <Reveal className={s.head}>
          <h2 id="live-title" className="ln-h2">
            Live in minutes.
          </h2>
        </Reveal>

        <Reveal className={s.path}>
          <svg className={s.pathSvg} viewBox="0 0 1200 240" aria-hidden>
            <defs>
              <mask id="ln-draw">
                <path className={s.draw} d={D} pathLength={1} />
              </mask>
            </defs>
            <path id="ln-path" className={s.dash} d={D} mask="url(#ln-draw)" />
            <g className={s.spark}>
              {ASSETS.sparkle ? <image href={ASSETS.sparkle} width="64" height="64" x="-32" y="-32" /> : <path d={STAR} fill="currentColor" transform="translate(-16 -16) scale(1.33)" />}
              <animateMotion dur="7s" repeatCount="indefinite" rotate="0" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
                <mpath href="#ln-path" />
              </animateMotion>
            </g>
          </svg>
          <div className={s.nodes}>
            {STEPS.map((t, i) => {
              const [x, y] = NODES[i];
              return (
                <div key={t} className={s.node} style={{ left: `${(x / 1200) * 100}%`, top: `calc(${(y / 240) * 100}% - 28px)` }}>
                  <span className={s.nodeDot}>{`0${i + 1}`}</span>
                  <span className={s.nodeText}>{t}</span>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Phones: the same three steps as a list. */}
        <div className={s.steps}>
          {STEPS.map((t, i) => (
            <Reveal key={t} className={`ln-glass ${s.step}`} delay={i * 100}>
              <span className={s.nodeDot}>{`0${i + 1}`}</span>
              <span className={s.nodeText}>{t}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
