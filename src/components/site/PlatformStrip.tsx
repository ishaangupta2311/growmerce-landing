import Image from "next/image";

/* Only the Shopify app has shipped. The rest stay on the page as a roadmap,
   but nothing here should read as somewhere a merchant can install today, so
   `live` drives the treatment everywhere the platform marks appear. */
const PLATFORMS = [
  { name: "Shopify", src: "/img/logos/logo-shopify.svg", w: 261, h: 75, cls: "h-8 sm:h-10", live: true },
  // Figma's woo artboard is a 259px square with the wordmark in a thin band;
  // this is that band trimmed to its ink bounds so it matches the others.
  { name: "WooCommerce", src: "/img/logos/logo-woocommerce.png", w: 777, h: 158, cls: "h-6 sm:h-8", live: false },
];

type Platform = (typeof PLATFORMS)[number];

/* Every rendering of a platform logo goes through this, so how an unshipped
   one looks is decided in one place. `dim` is the one thing worth varying:
   the thinner wordmarks disappear at the row's opacity once they are down to
   menu size. */
function PlatformMark({
  platform,
  className,
  dim = "opacity-45",
}: {
  platform: Platform;
  className?: string;
  dim?: string;
}) {
  return (
    <Image
      src={platform.src}
      alt={platform.name}
      width={platform.w}
      height={platform.h}
      className={`object-contain ${className ?? ""} ${platform.live ? "" : `${dim} grayscale`}`}
    />
  );
}

/* Greying a mark tells a sighted reader it is not ready; this says the same
   thing in text, so the distinction survives without colour. Shipped
   platforms get no counterpart label — the section heading already says the
   product is available on them. */
function ComingSoon({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bricolage text-[10px] font-bold tracking-[0.1em] text-charcoal/45 uppercase ${className ?? ""}`}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-charcoal/30" />
      Coming soon
    </span>
  );
}

/* One platform and its status. The marks are different heights; a common band
   keeps them on one baseline instead of stepping, and keeps the labels level
   too. */
function PlatformItem({ platform }: { platform: Platform }) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2.5">
      <span className="flex h-9 items-center sm:h-11">
        <PlatformMark platform={platform} className={`w-auto ${platform.cls}`} />
      </span>
      {!platform.live && <ComingSoon />}
    </div>
  );
}

/* The logo row. It sizes to its contents and keeps one even gap rather than
   stretching across the container — spreading the marks over a 1370px row
   leaves them looking unrelated. The two marks fit a phone's width, so it is
   the same row at every size. Every surface that shows the platforms in a
   line uses this, so the rhythm is fixed in one place. */
function PlatformLogos({ className }: { className?: string }) {
  return (
    <div
      className={`flex flex-wrap items-start justify-center gap-x-10 gap-y-6 sm:gap-x-16 ${className ?? ""}`}
    >
      {PLATFORMS.map((p) => (
        <PlatformItem key={p.name} platform={p} />
      ))}
    </div>
  );
}

export default function PlatformStrip({
  label = "Available on",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <section
      aria-label={`${label} these platforms`}
      className={`bg-peach py-8 ${className ?? ""}`}
    >
      <div className="mx-auto flex max-w-[1370px] flex-col items-center justify-center gap-6 px-6 lg:flex-row lg:gap-14">
        <p className="shrink-0 font-bricolage text-[13px] font-bold tracking-[0.16em] text-charcoal/55 uppercase">
          {label}
        </p>
        <PlatformLogos />
      </div>
    </section>
  );
}

export { PLATFORMS, PlatformLogos, PlatformMark, ComingSoon };
export type { Platform };
