import Link from "next/link";
import Reveal from "./Reveal";
import { href } from "./nav";

export const COLS = ["Native Shopify search", "Chatbot apps", "Enterprise search", "Growsearch"] as const;

export const ROWS: { k: string; v: (boolean | string)[] }[] = [
  { k: "Reads a full sentence (price, colour, “not white”)", v: [false, true, "partly", true] },
  { k: "Lives in the search bar itself", v: [true, false, true, true] },
  { k: "Never returns an empty page", v: [false, "sometimes", "partly", true] },
  { k: "Shows which searches became orders", v: [false, false, true, true] },
  { k: "Live this week, no developer", v: [true, true, "usually weeks", true] },
  { k: "Flat monthly price, no revenue share", v: ["free", "varies", "custom quote", true] },
];

function Mark({ v, strong }: { v: boolean | string; strong?: boolean }) {
  if (v === true)
    return (
      <span className={strong ? "font-semibold text-(--text)" : "text-(--text-2)"} aria-label="Yes">
        ✓
      </span>
    );
  if (v === false)
    return (
      <span className="text-(--muted)" aria-label="No">
        —
      </span>
    );
  return <span className="mono text-[12px] text-(--text-2)">{v}</span>;
}

export function MatrixTable() {
  return (
    <div className="overflow-x-auto rounded-[16px] border border-(--border)">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr>
            <th className="sticky left-0 w-[34%] bg-(--stage) px-5 py-4" />
            {COLS.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={`label px-4 py-4 text-center text-[10.5px] leading-[1.4] font-medium ${
                  i === 3 ? "border-t-2 border-t-(--signal) bg-(--surface) text-(--text)" : "text-(--muted)"
                }`}
              >
                {c}

              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.k} className="border-t border-(--hair)">
              <th scope="row" className="sticky left-0 bg-(--stage) px-5 py-4 text-[14.5px] font-normal text-(--text-2)">
                {r.k}
              </th>
              {r.v.map((v, i) => (
                <td key={i} className={`px-4 py-4 text-center text-[17px] ${i === 3 ? "bg-(--surface)" : ""}`}>
                  <Mark v={v} strong={i === 3} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CompareMatrix() {
  return (
    <section id="compare" className="border-b border-(--hair)">
      <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10 lg:py-28">
        <Reveal className="max-w-[760px]">
          <p className="label text-(--signal)">Compared</p>
          <h2 className="h2 mt-4">Not a chatbot. Not a platform migration.</h2>
          <p className="mt-4 text-[17px] leading-[1.6] text-(--text-2)">
            Native search matches words. Chatbots sit beside the store. Enterprise search takes a quarter and a contract.
            Growsearch is the bar itself, live this week.
          </p>
        </Reveal>
        <Reveal className="mt-12">
          <MatrixTable />
        </Reveal>
        <p className="mt-5">
          <Link href={href.compare} className="link text-[14.5px]">
            See the same search run through both →
          </Link>
        </p>
      </div>
    </section>
  );
}
