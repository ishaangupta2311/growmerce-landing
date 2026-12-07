import type { Metadata } from "next";
import { COMPARE_FAQ } from "@/lib/faqs";
import BeforeAfter from "../_components/BeforeAfter";
import Faq from "../_components/Faq";
import FinalCta from "../_components/FinalCta";
import Reveal from "../_components/Reveal";
import { SectionHead } from "../_components/ui";
import { Check, Dash } from "../_components/icons";
import styles from "../shopfront.module.css";

export const metadata: Metadata = {
  title: "Compare",
  description: "The same search, run through keyword search and through Growsearch. Then an honest look at where native search, chatbots, enterprise search and recommendation apps are each the right call.",
};

/* The capability matrix, argued at the level of categories rather than
   vendors, as on the live compare page. */
type Mark = "yes" | "part" | "no";
const COLUMNS = [
  { key: "native", label: "Native store search", note: "What your platform ships with" },
  { key: "recs", label: "Recommendation apps", note: "Related and upsell products; never the bar" },
  { key: "plugins", label: "General AI plugins", note: "Assistants bolted beside the storefront" },
  { key: "us", label: "Growsearch", note: "Installed on your existing theme" },
] as const;
type K = (typeof COLUMNS)[number]["key"];
const ROWS: { capability: string; detail: string; marks: Record<K, Mark> }[] = [
  { capability: "Reads a sentence, not keywords", detail: "“something warm for a rainy commute”, not warm + commute", marks: { native: "no", recs: "no", plugins: "yes", us: "yes" } },
  { capability: "Recovers a search that finds nothing", detail: "Offers the nearest real shelf instead of an empty page", marks: { native: "no", recs: "part", plugins: "part", us: "yes" } },
  { capability: "Lets the shopper keep talking", detail: "“only under $20”, “actually, show me sunscreens”", marks: { native: "no", recs: "no", plugins: "yes", us: "yes" } },
  { capability: "Sells from the results themselves", detail: "Add to cart without leaving the list", marks: { native: "part", recs: "yes", plugins: "part", us: "yes" } },
  { capability: "Ranks on what you can actually ship", detail: "Out of stock ranked down, not silently dropped", marks: { native: "part", recs: "no", plugins: "no", us: "yes" } },
  { capability: "Reports the revenue it earned", detail: "Search-attributed checkouts, click-through, add-to-cart rate", marks: { native: "no", recs: "part", plugins: "no", us: "yes" } },
  { capability: "Tells you what you don’t stock", detail: "Every zero-result term, collected as a buying list", marks: { native: "no", recs: "no", plugins: "no", us: "yes" } },
  { capability: "Wears your theme on arrival", detail: "Nothing to design, no widget bolted to the corner", marks: { native: "yes", recs: "part", plugins: "no", us: "yes" } },
];

const RIGHT = [
  { id: "native", h: "Native search is right when", p: "your catalogue is small and your product names are what shoppers type. Under about a hundred products, menus and a keyword bar do the job. Do not pay for understanding you do not need." },
  { id: "chatbots", h: "A chatbot is right when", p: "the questions are about policy, not products: returns, shipping, sizing. A good support bot earns its keep there. It does not belong in the search bar, and it cannot see your inventory the way a search index does." },
  { id: "enterprise", h: "Enterprise search is right when", p: "you have a team to run it. Klevu and Searchspring serve large, complex catalogues with merchandising rules, integrations and account managers, and they price accordingly. If that is you, you already know." },
  { id: "recs", h: "Recommendation apps are right when", p: "you want to lift the average order after a shopper has already found something. They act late in the visit. Search acts first, when the shopper is telling you what they want." },
];

export default function ComparePage() {
  return (
    <>
      <section className="wrap pt-16 text-center max-md:pt-10">
        <p className="eyebrow rise text-(--green)">Compare</p>
        <h1 className="h1 rise mx-auto mt-5 max-w-[820px]" style={{ animationDelay: "60ms" }}>
          The same search, run through <em>both</em>.
        </h1>
        <p className="lede rise mx-auto mt-5 max-w-[52ch]" style={{ animationDelay: "120ms" }}>
          Pick a sentence a shopper would type, then slide between the two. The difference is the product.
        </p>
        <div className="rise-panel mt-10" style={{ animationDelay: "200ms" }}>
          <BeforeAfter />
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="Capabilities" title="What each kind of tool can do." body="Categories, not vendors: every merchant can place their own stack in one of these columns, and nobody has to argue about a roadmap." />
        <Reveal className={`${styles.cmpScroll} mt-10`}>
          <table className={styles.cmp}>
            <thead>
              <tr>
                <th scope="col" />
                {COLUMNS.map((c) => (
                  <th key={c.key} scope="col" className={c.key === "us" ? styles.us : ""}>
                    {c.label}
                    <small>{c.note}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.capability}>
                  <th scope="row">
                    {r.capability}
                    <small>{r.detail}</small>
                  </th>
                  {COLUMNS.map((c) => (
                    <td key={c.key} className={c.key === "us" ? styles.us : ""}>
                      <Cell mark={r.marks[c.key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        <p className="mt-4 text-[13.5px] text-(--ink-3)">
          <span className="pill pill-amber mr-2">Partly</span> some products in the category do it, or do a piece of it.
        </p>
      </section>

      <section className="deep border-y border-(--line)">
        <div className="wrap section">
          <SectionHead eyebrow="Where each one is right" title="Honest about the alternatives." body="Each of these is the right call for someone. Here is who." />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {RIGHT.map((r, i) => (
              <Reveal key={r.id} id={r.id} delay={i * 50} className="card scroll-mt-24 p-6">
                <h3 className="h3 text-[20px]">{r.h}</h3>
                <p className="mt-3 text-[15.5px] leading-[1.55] text-(--ink-2)">{r.p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow="FAQ" title="Compared with the alternatives." size="h2-sm" />
          </div>
          <Reveal delay={60}>
            <Faq items={COMPARE_FAQ} />
          </Reveal>
        </div>
      </section>

      <FinalCta title="Compare it against your own search." body="Type your store URL. We photograph your search as it is today and draw Growsearch beside it." />
    </>
  );
}

function Cell({ mark }: { mark: Mark }) {
  if (mark === "yes")
    return (
      <span className="text-(--green)">
        <Check /> <span className="sr-only">Yes</span>
      </span>
    );
  if (mark === "part") return <span className="pill pill-amber">Partly</span>;
  return (
    <span className="text-(--ink-3)">
      <Dash /> <span className="sr-only">No</span>
    </span>
  );
}
