import r from "./reel.module.css";

/**
 * A titled card on the dashboard, and the scroll container its table needs.
 *
 * Between a phone and a laptop these tables are wider than the card and scroll
 * sideways, and a region that scrolls has to be reachable by keyboard: hence
 * `tabIndex={0}` and the group label. (On a phone the rows restack instead;
 * see `.table` in reel.module.css.)
 */
export default function Panel({
  title,
  action,
  children,
  scroll = false,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  scroll?: boolean;
  className?: string;
}) {
  return (
    <section className={`${r.panel} ${className}`}>
      <header className={r.panelHead}>
        <h2 className={r.panelTitle}>{title}</h2>
        {action}
      </header>
      {scroll ? (
        <div role="group" aria-label={`${title}, scrollable`} tabIndex={0} className={r.panelScroll}>
          {children}
        </div>
      ) : (
        <div className={r.panelBody}>{children}</div>
      )}
    </section>
  );
}
