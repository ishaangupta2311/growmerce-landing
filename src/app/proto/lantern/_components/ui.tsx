import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/** Mono label, optionally with the ember "live" dot. */
export function Label({ dot, children, className = "" }: { dot?: boolean | "blue" | "off"; children: ReactNode; className?: string }) {
  return (
    <span className={`ln-label ${className}`}>
      {dot ? <i className={`ln-dot ${dot === "blue" ? "ln-dot-blue" : dot === "off" ? "ln-dot-off" : ""}`} aria-hidden /> : null}
      {children}
    </span>
  );
}

export function Status({ live, className = "" }: { live: boolean; className?: string }) {
  return <span className={`ln-status ${live ? "is-live" : ""} ${className}`}>{live ? "live" : "soon"}</span>;
}

/** The glass card; everything that floats uses it. */
export function Glass({ className = "", children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={`ln-glass ${className}`} {...rest}>
      {children}
    </div>
  );
}

type PillProps = { ghost?: boolean; small?: boolean; className?: string; children: ReactNode };

export function PillLink({ ghost, small, className = "", children, ...rest }: PillProps & ComponentProps<typeof Link>) {
  return (
    <Link className={`ln-pill ${ghost ? "ln-pill-ghost" : ""} ${small ? "ln-pill-sm" : ""} ${className}`} {...rest}>
      {children}
    </Link>
  );
}
export function PillA({ ghost, small, className = "", children, ...rest }: PillProps & ComponentProps<"a">) {
  return (
    <a className={`ln-pill ${ghost ? "ln-pill-ghost" : ""} ${small ? "ln-pill-sm" : ""} ${className}`} {...rest}>
      {children}
    </a>
  );
}
export function PillButton({ ghost, small, className = "", children, type = "button", ...rest }: PillProps & ComponentProps<"button">) {
  return (
    <button type={type} className={`ln-pill ${ghost ? "ln-pill-ghost" : ""} ${small ? "ln-pill-sm" : ""} ${className}`} {...rest}>
      {children}
    </button>
  );
}

/** The Shopify bag, for "Install on Shopify" pills. */
export function ShopifyBag({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/img/logos/shopify-bag.svg" alt="" width={16} height={18} className={`h-[18px] w-4 ${className}`} />;
}
