import Link from "next/link";
import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { FOOTER_COLUMNS } from "./nav";
import { DemoButton } from "./DemoModal";
import { AppStoreBadge, Instagram, LinkedIn } from "./icons";

export default function Footer() {
  return (
    <footer className="rule">
      <div className="wrap pt-16 pb-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_repeat(5,1fr)] md:gap-6">
          <div className="col-span-2 max-w-[300px] md:col-span-1">
            <div className="flex items-center gap-2.5 text-[17px] font-semibold text-(--ink)">
              <GrowmerceMark className="size-[26px]" />
              Growmerce
            </div>
            <p className="mt-4 text-[14.5px] leading-[1.5] text-(--ink-2)">
              Growsearch is built by Growmerce, an ecommerce AI studio. One product today; more when this one has earned it.
            </p>
            <a href={SHOPIFY_APP_LISTING} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block transition-opacity hover:opacity-85">
              <AppStoreBadge className="h-[52px] w-auto" />
            </a>
            <p className="mono mt-4 text-[12px] tracking-[0.02em] text-(--ink-3)">WooCommerce and BigCommerce: coming soon.</p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-(--ink-3)">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.items.map((it) => (
                  <li key={it.label}>
                    {it.demo ? (
                      <DemoButton source="footer" className="text-[14.5px] text-(--ink-2) transition-colors hover:text-(--ink)">
                        {it.label}
                      </DemoButton>
                    ) : (
                      <Link href={it.href!} className="text-[14.5px] text-(--ink-2) transition-colors hover:text-(--ink)">
                        {it.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="rule mt-14 flex flex-col gap-4 pt-6 text-[13px] text-(--ink-3) sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Growmerce. Redesign prototype A, “Shopfront”.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-(--ink)">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-(--ink)">
              Terms
            </Link>
            <a href="https://www.linkedin.com/company/growmerce-ai/" target="_blank" rel="noopener noreferrer" aria-label="Growmerce on LinkedIn" className="hover:text-(--ink)">
              <LinkedIn />
            </a>
            <a href="https://www.instagram.com/growmerce.ai/" target="_blank" rel="noopener noreferrer" aria-label="Growmerce on Instagram" className="hover:text-(--ink)">
              <Instagram />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
