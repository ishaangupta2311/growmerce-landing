import Link from "next/link";
import { SHOPIFY_APP_LISTING } from "@/components/proto/actions";
import { Wordmark } from "./Header";
import { DemoButton } from "./DemoModal";
import { href } from "./nav";

type L = { label: string; to?: string; demo?: boolean };

const COLUMNS: { title: string; links: L[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Growsearch", to: href.growsearch },
      { label: "Features", to: href.features },
      { label: "Analytics", to: href.analytics },
      { label: "Pricing", to: href.pricing },
      { label: "Try it on your store", to: href.try },
      { label: "Demo store", demo: true },
    ],
  },
  {
    title: "Compare",
    links: [
      { label: "vs Shopify search", to: `${href.compare}#native` },
      { label: "vs chatbot apps", to: `${href.compare}#chatbots` },
      { label: "vs enterprise search", to: `${href.compare}#enterprise` },
      { label: "vs recommendation apps", to: `${href.compare}#recommendations` },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Is it a fit?", to: href.fit },
      { label: "Blog", to: href.blog },
      { label: "Help centre", to: href.help },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: href.about },
      { label: "Contact", to: href.contact },
      { label: "Affiliate program", to: href.affiliates },
    ],
  },
];

function ShopifyBag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M5.5 7.5h13l-1 13h-11l-1-13Z" />
      <path d="M9 9.5V6.5a3 3 0 0 1 6 0v3" strokeLinecap="round" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-(--hair) bg-(--stage-2)">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-10 sm:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="max-w-[340px]">
            <Link href={href.home} aria-label="Growmerce home">
              <Wordmark />
            </Link>
            <p className="mono mt-5 text-[13px] leading-[1.7] text-(--text-2)">
              Growsearch is built by Growmerce, an ecommerce AI studio. One product today; more when this one has earned it.
            </p>
            <a
              href={SHOPIFY_APP_LISTING}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-3 rounded-[10px] border border-(--border) bg-(--stage) py-2.5 pr-4 pl-3 transition-colors hover:border-[#3b4048]"
            >
              <ShopifyBag className="size-6 text-(--good)" />
              <span>
                <span className="label block text-[10px] text-(--muted)">Live on the</span>
                <span className="mt-1 block text-[14px] font-medium text-(--text)">Shopify App Store</span>
              </span>
            </a>
            <p className="mt-4 text-[13px] text-(--muted)">WooCommerce and BigCommerce: coming soon.</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-4">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="label text-(--muted)">{col.title}</p>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.demo ? (
                        <DemoButton source="footer" className="text-left text-[14px] text-(--text-2) transition-colors hover:text-(--text)">
                          {l.label}
                        </DemoButton>
                      ) : (
                        <Link href={l.to!} className="text-[14px] text-(--text-2) transition-colors hover:text-(--text)">
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-(--hair) pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="mono text-[12.5px] text-(--muted)">© 2026 Growmerce · Prototype B, “Instrument”</p>
          <div className="flex items-center gap-6">
            <Link href={href.privacy} className="text-[13px] text-(--muted) hover:text-(--text)">
              Privacy
            </Link>
            <Link href={href.terms} className="text-[13px] text-(--muted) hover:text-(--text)">
              Terms
            </Link>
            <a href="https://www.linkedin.com/company/growmerce-ai/" target="_blank" rel="noopener noreferrer" className="text-[13px] text-(--muted) hover:text-(--text)">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/growmerce.ai/" target="_blank" rel="noopener noreferrer" className="text-[13px] text-(--muted) hover:text-(--text)">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
