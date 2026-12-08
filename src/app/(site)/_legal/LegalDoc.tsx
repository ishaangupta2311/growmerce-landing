import type { ReactNode } from "react";
import { serif } from "../_components/fonts";
import { Slate } from "../_tools/bits";
import t from "../_tools/tools.module.css";
import OnThisPage from "./OnThisPage";
import c from "./legal.module.css";

/* A paragraph, or a bulleted list of them. */
type Block = ReactNode | { list: ReactNode[] };

export type LegalSection = {
  id: string;
  heading: string;
  body: Block[];
};

function isList(block: Block): block is { list: ReactNode[] } {
  return typeof block === "object" && block !== null && "list" in block;
}

/* Legal pages are read, not scanned: one comfortable measure in the reel's
   daylight, and an index that follows the reader down the page so a long
   policy stays navigable. The site's shell supplies the nav and the footer. */
export default function LegalDoc({
  title,
  updatedLabel,
  updated,
  intro,
  sections,
}: {
  /** The page's name; one word of it in `<em>` takes the serif accent. */
  title: ReactNode;
  updatedLabel?: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <article className={c.doc} data-em-tone="bone">
        <header className={c.head}>
          <div className={`${t.wrap} ${c.headIn}`}>
            <Slate>Legal</Slate>
            <h1 className={`${t.h1} ${c.h}`}>{title}</h1>
            <p className={c.intro}>{intro}</p>
            <p className={c.date}>
              {updatedLabel ?? "Last updated"} {updated}
            </p>
          </div>
        </header>

        <div className={`${t.wrap} ${c.body}`}>
          <OnThisPage items={sections.map(({ id, heading }) => ({ id, heading }))} />

          {/* No scroll reveals here on purpose: a policy should be readable the
              moment it loads, not faded in a clause at a time. */}
          <div className={c.text}>
            {sections.map((section, i) => (
              <section key={section.id} id={section.id} className={c.sec}>
                <h2 className={c.secH}>
                  <span className={c.secN} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {section.heading}
                </h2>
                {section.body.map((block, j) =>
                  isList(block) ? (
                    <ul key={j} className={c.list}>
                      {block.list.map((item, k) => (
                        <li key={k}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={j}>{block}</p>
                  ),
                )}
              </section>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
