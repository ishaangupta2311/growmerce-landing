import type { Metadata } from "next";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { prismArt } from "../_components/assets";
import ContactForm from "../_components/ContactForm";
import Cta from "../_components/Cta";
import Img from "../_components/Img";
import { TOOLS_MENU } from "../_components/nav";
import Reveal from "../_components/Reveal";
import s from "../prism.module.css";

export const metadata: Metadata = {
  title: "About",
  description: "Growmerce is a small ecommerce AI studio. One tool live, more on the bench. Founder-led.",
};

/* Copy is shortened from src/lib/faqs.ts (the About answers), never invented. */
export default function AboutPage() {
  const art = prismArt();
  const desk = art.src["P-09"];
  const cube = art.src["P-03a"];
  return (
    <>
      <section className={s.pageTop} aria-label="About Growmerce">
        <div className={s.wrap}>
          <Reveal className={s.head}>
            <span className={s.eyebrow}>
              <i />
              About
            </span>
            <h1 className={`${s.display} ${s.h1} ${s.headTitle}`}>A small studio that ships.</h1>
          </Reveal>
          <Reveal className={s.desk}>
            {desk ? (
              <Img src={desk} alt="A small online shop's packing desk: parcels, tissue paper, a label printer and a laptop" />
            ) : (
              <>
                <div className={s.deskShape} style={{ left: "8%", top: "22%", width: "26%", height: "48%", transform: "rotate(-4deg)" }} />
                <div className={s.deskShape} style={{ left: "40%", top: "30%", width: "22%", height: "40%", transform: "rotate(5deg)" }} />
                <div className={s.deskShape} style={{ left: "68%", top: "18%", width: "24%", height: "56%", transform: "rotate(-2deg)" }} />
              </>
            )}
          </Reveal>
          <div className={s.aboutGrid}>
            <Reveal className={`${s.tile} ${s.glass} ${s.studio}`}>
              <div className={s.studioText}>
                <span className={s.eyebrow}>
                  <i />
                  The studio
                </span>
                <p className={`${s.display} ${s.studioLine}`}>
                  Growmerce builds and runs its own AI tools for online stores. One is live today. The next gets built once Growsearch has earned its place.
                </p>
                <div className={s.chips}>
                  {TOOLS_MENU.map((t) => (
                    <span key={t.full} className={`${s.tag} ${t.status === "live" ? s.tagLive : ""}`}>
                      {t.full} · {t.status}
                    </span>
                  ))}
                </div>
              </div>
              <div className={s.studioArt} aria-hidden>
                {cube ? <Img src={cube} alt="" /> : <GrowmerceMark />}
              </div>
            </Reveal>
            <Reveal delay={80} className={`${s.tile} ${s.dark} ${s.founder}`}>
              <span className={`${s.eyebrow} ${s.warm} ${s.onDark}`}>
                <i />
                Founder
              </span>
              <p className={`${s.display} ${s.founderLine}`}>The person who writes the code is the person who answers your demo call.</p>
              <div className={s.founderFoot}>
                <GrowmerceMark />
                <span className={s.mono}>Founder-led · small team</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className={s.section} id="contact" aria-label="Contact">
        <div className={s.wrap}>
          <div className={s.grid2} style={{ alignItems: "start", gap: 32 }}>
            <Reveal className={s.head} style={{ marginBottom: 0 }}>
              <span className={s.eyebrow}>
                <i />
                Contact
              </span>
              <h2 className={`${s.display} ${s.h2} ${s.headTitle}`}>Talk to the founder.</h2>
              <p className={s.lede} style={{ maxWidth: 420 }}>
                Say what you sell and what search costs you. A person replies.
              </p>
            </Reveal>
            <Reveal delay={80} className={`${s.tile} ${s.dark}`} style={{ padding: 32 }}>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}
