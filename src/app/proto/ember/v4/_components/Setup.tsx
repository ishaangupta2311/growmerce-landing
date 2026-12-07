import Reveal from "./Reveal";
import { SETUP } from "./copy";
import Folio from "./Folio";
import v from "../v4.module.css";

/** Three steps, set like the numbered lines of a short form. */
export default function Setup() {
  return (
    <section className={v.sec} data-em-tone="bone">
      <div className={v.wrap}>
        <Folio n="03" label="Setting up" />
        <div className={v.setup}>
          <div>
            <h2 className={v.h2}>
              Up and running <em>in minutes.</em>
            </h2>
            <p className={v.body}>Your theme, checkout and products stay exactly as they are.</p>
          </div>
          <ol className={v.setupList}>
            {SETUP.map((x, i) => (
              <Reveal as="li" key={x.title} delay={i * 110} className={v.setupItem}>
                <span className={v.setupN} aria-hidden>
                  {i + 1}
                </span>
                <div>
                  <h3 className={v.h3}>{x.title}</h3>
                  <p>{x.line}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
