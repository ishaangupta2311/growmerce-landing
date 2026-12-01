import Link from "next/link";
import Reveal from "./Reveal";
import { Check, Dash } from "./icons";
import { href } from "./nav";
import styles from "../shopfront.module.css";

const COLS = [
  { key: "native", label: "Native Shopify search", note: "What the theme ships with" },
  { key: "chat", label: "Chatbot apps", note: "A widget beside the store" },
  { key: "enterprise", label: "Enterprise search", note: "Platforms for big catalogues" },
  { key: "us", label: "Growsearch", note: "The bar itself" },
] as const;

type K = (typeof COLS)[number]["key"];
const ROWS: { label: string; note: string; marks: Record<K, boolean> }[] = [
  { label: "Reads full sentences", note: "price, colour, “not white”", marks: { native: false, chat: true, enterprise: true, us: true } },
  { label: "Lives in the search bar itself", note: "no second window to open", marks: { native: true, chat: false, enterprise: true, us: true } },
  { label: "Live this week", note: "install, index, done", marks: { native: true, chat: true, enterprise: false, us: true } },
  { label: "Flat monthly price", note: "no revenue share, cancel any time", marks: { native: true, chat: true, enterprise: false, us: true } },
];

/** S7. Four columns, four rows, one honest strip. */
export default function CompareStrip() {
  return (
    <section className="wrap section">
      <Reveal className="max-w-[640px]">
        <p className="eyebrow text-(--green)">Compare</p>
        <h2 className="h2 mt-5">Not a chatbot. Not a six-week project.</h2>
        <p className="mt-5 text-[17px] leading-[1.55] text-(--ink-2)">
          Native search matches words. Chatbots sit beside the store. Enterprise search is a project. Growsearch is the bar itself, live this week.
        </p>
      </Reveal>
      <Reveal className={`${styles.cmpScroll} mt-10`}>
        <table className={styles.cmp}>
          <thead>
            <tr>
              <th scope="col" />
              {COLS.map((c) => (
                <th key={c.key} scope="col" className={c.key === "us" ? styles.us : ""}>
                  {c.label}
                  <small>{c.note}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label}>
                <th scope="row">
                  {r.label}
                  <small>{r.note}</small>
                </th>
                {COLS.map((c) => (
                  <td key={c.key} className={c.key === "us" ? styles.us : ""}>
                    {r.marks[c.key] ? (
                      <span className="inline-flex items-center gap-1.5 text-(--green)">
                        <Check /> <span className="sr-only">Yes</span>
                      </span>
                    ) : (
                      <span className="text-(--ink-3)">
                        <Dash /> <span className="sr-only">No</span>
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
      <Reveal className="mt-6">
        <Link href={href.compare} className="link text-[15px]">
          See the full comparison, including the same search run through both →
        </Link>
      </Reveal>
    </section>
  );
}
