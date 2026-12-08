import r from "./reel.module.css";

/**
 * The dashboard's tables.
 *
 * A real `<table>`, not a grid of divs: every one of these is a list of
 * records with shared columns, and that is what lets a screen reader announce
 * "Store, acme.myshopify.com" instead of a wall of unlabelled cells. The
 * `<caption>` names the table and is visually hidden, because the panel header
 * above it already says the same thing to anyone who can see it.
 *
 * On a phone the rows restack as small cards (reel.module.css), which changes
 * each element's `display`, and some browsers stop treating a table as a table
 * when that happens. So every element states its role outright.
 */

export function Table({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <table role="table" className={r.table}>
      <caption className={r.sr}>{caption}</caption>
      {children}
    </table>
  );
}

export function Head({ children }: { children: React.ReactNode }) {
  return (
    <thead role="rowgroup">
      <tr role="row">{children}</tr>
    </thead>
  );
}

export function Th({ children, numeric = false }: { children: React.ReactNode; numeric?: boolean }) {
  return (
    <th role="columnheader" scope="col" className={`${r.th} ${numeric ? r.num : ""}`}>
      {children}
    </th>
  );
}

export function Body({ children }: { children: React.ReactNode }) {
  return <tbody role="rowgroup">{children}</tbody>;
}

export function Row({ children }: { children: React.ReactNode }) {
  return (
    <tr role="row" className={r.row}>
      {children}
    </tr>
  );
}

/**
 * A cell. `numeric` right-aligns it with tabular figures: money that is not
 * right-aligned cannot be compared down a column.
 *
 * Two things are for the phone, where the column headings are not on screen:
 * `label` is the heading the cell shows above its value, and `primary` marks
 * the one amount that sits beside the row's name.
 */
export function Td({
  children,
  numeric = false,
  primary = false,
  label,
}: {
  children: React.ReactNode;
  numeric?: boolean;
  primary?: boolean;
  label?: string;
}) {
  return (
    <td
      role="cell"
      data-label={label}
      data-primary={primary ? "" : undefined}
      className={`${r.td} ${numeric ? r.num : ""}`}
    >
      {children}
    </td>
  );
}

/**
 * The first cell of a row: the thing the row is *about*.
 *
 * `scope="row"` turns it into the row's header, which is what lets a screen
 * reader prefix every other cell with the store name instead of reading five
 * numbers with nothing attached to them.
 */
export function RowHeader({ children }: { children: React.ReactNode }) {
  return (
    <th role="rowheader" scope="row" className={r.rowHead}>
      {children}
    </th>
  );
}
