import { CheckIcon } from "../../_components/icons";
import c from "../compare.module.css";

type Mark = "yes" | "some" | "no";

const MARKS: Record<Mark, string> = { yes: "Yes", some: "Some do", no: "Not usually" };

/* Columns are kinds of tool, not products, so each mark is about the kind as
   a whole: "Some do" when at least one well-known tool of that kind says it
   does this on its own site. Checked January 2027; check again before
   changing a mark. */
const COLUMNS = ["Native store search", "Recommen\u00addation apps" /* may hyphenate where it is tight */, "AI chat plugins", "Growsearch"];

const ROWS: { does: string; marks: [Mark, Mark, Mark, Mark] }[] = [
  { does: "Reads a sentence, not just keywords", marks: ["some", "no", "yes", "yes"] },
  { does: "Offers close matches when nothing fits exactly", marks: ["some", "some", "some", "yes"] },
  { does: "Takes follow-ups like “only under $20”", marks: ["no", "no", "yes", "yes"] },
  { does: "Adds to cart from the results", marks: ["some", "yes", "yes", "yes"] },
  { does: "Shows you what shoppers couldn’t find", marks: ["some", "some", "some", "yes"] },
  { does: "Matches your store’s theme", marks: ["yes", "some", "some", "yes"] },
];

function Glyph({ mark }: { mark: Mark }) {
  return (
    <i className={c.mark} data-mark={mark} aria-hidden>
      {mark === "yes" ? <CheckIcon /> : null}
    </i>
  );
}

/** What the three marks mean. */
export function Key() {
  return (
    <ul className={c.key}>
      {(Object.keys(MARKS) as Mark[]).map((m) => (
        <li key={m}>
          <Glyph mark={m} />
          {MARKS[m]}
        </li>
      ))}
    </ul>
  );
}

/**
 * The comparison. A real table at every width. On a phone each row's name
 * takes a line of its own over its four marks, and the column names stay
 * under the nav while the rows go by. Laying a table out as a grid drops its
 * roles, so they are written out.
 */
export default function Matrix() {
  return (
    <table role="table" className={c.table} aria-labelledby="matrix-h">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col" className={c.corner}>
            <span>What it does</span>
          </th>
          {COLUMNS.map((name) => (
            <th key={name} role="columnheader" scope="col" className={c.col}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {ROWS.map((row) => (
          <tr key={row.does} role="row">
            <th role="rowheader" scope="row" className={c.does}>
              {row.does}
            </th>
            {row.marks.map((m, i) => (
              <td key={COLUMNS[i]} role="cell" className={c.cell}>
                <Glyph mark={m} />
                <span className={c.word}>{MARKS[m]}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
