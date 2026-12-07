import type { Metadata } from "next";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import ContactForm from "../_components/ContactForm";
import Reveal from "../_components/Reveal";
import { ASSETS } from "../_components/assets";
import { LinkedInIcon } from "../_components/icons";
import { SOCIAL } from "../_components/routes";
import { Label, PillA } from "../_components/ui";
import pr from "../_components/pages.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Growmerce is a small team that builds AI tools for stores and runs them in production. Growsearch first; the rest when it has earned them.",
};

/* Bokeh lights for the CSS stand-in of L-05 (the night high street). */
const LIGHTS = [
  [6, 62, 120],
  [18, 70, 70],
  [29, 58, 160],
  [41, 74, 90],
  [55, 66, 130],
  [66, 72, 80],
  [78, 60, 150],
  [90, 70, 100],
  [97, 64, 70],
];

export default function AboutPage() {
  return (
    <>
      <section className={pr.street} aria-labelledby="ab-title">
        {ASSETS.street ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSETS.street} alt="" className={pr.streetImg} />
            <div className={pr.streetShade} aria-hidden />
          </>
        ) : (
          <div className={pr.bokeh} aria-hidden>
            {LIGHTS.map(([x, y, d], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2, animationDelay: `${i * -1.3}s` }} />
            ))}
          </div>
        )}
        <div className={pr.wet} aria-hidden />
        <div className={`ln-wrap ${pr.streetCopy}`}>
          <span className="ln-eyebrow ln-rise">
            <i className="ln-dot" aria-hidden />
            About Growmerce
          </span>
          <h1 id="ab-title" className="ln-h1 ln-rise mt-6" style={{ "--ln-delay": "80ms" } as React.CSSProperties}>
            A studio, not a suite.
          </h1>
          <p className="ln-body ln-rise mx-auto mt-6 max-w-[560px]" style={{ "--ln-delay": "180ms" } as React.CSSProperties}>
            Growmerce is a small team that builds AI tools for stores and runs them in production. Growsearch first; the rest when it has earned them.
          </p>
        </div>
      </section>

      <section className={`ln-paper ${pr.section}`} aria-label="Founder">
        <div className="ln-wrap">
          <div className={pr.founder}>
            <Reveal className={pr.portrait}>
              {ASSETS.founder ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ASSETS.founder} alt="The founder of Growmerce" />
              ) : (
                /* No portrait supplied (L-09): the lit mark on indigo stands in. */
                <GrowmerceMark />
              )}
            </Reveal>
            <Reveal delay={120}>
              <Label dot>Founder-led</Label>
              <h2 className="ln-h3 mt-4 text-[clamp(26px,2.6vw,34px)]">The person who answers your message wrote the code.</h2>
              <p className="ln-body mt-4">Small on purpose. Growsearch runs on real stores before the next tool gets a line of engineering.</p>
              <PillA ghost small href={SOCIAL.linkedin} target="_blank" rel="noopener noreferrer" className="mt-6">
                <LinkedInIcon className="size-4" />
                LinkedIn
              </PillA>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="contact" className={`ln-stage ${pr.contact}`} aria-labelledby="ct-title">
        <div className="ln-curtain" aria-hidden />
        <div className="ln-curtain ln-curtain-b" aria-hidden />
        <div className="ln-floor" aria-hidden />
        <div className={`ln-wrap relative z-[3] ${pr.contactGrid}`}>
          <Reveal>
            <Label dot>Contact</Label>
            <h2 id="ct-title" className="ln-h2 mt-5">
              Say hello.
            </h2>
            <p className="ln-body mt-5 max-w-[36ch]">A store URL and a line about what you sell is plenty.</p>
          </Reveal>
          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
        <div className="ln-vignette" aria-hidden />
      </section>
    </>
  );
}
