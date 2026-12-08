import Image from "next/image";

/**
 * A post's picture, filling the box it is put in (the box sets the shape).
 * Library images (/uploads/…) are resized per device by the Next.js
 * optimiser; an external URL an editor pasted is shown as it is, since the
 * optimiser is deliberately not open to arbitrary hosts. `first` is for the
 * picture at the top of a page, which should not wait its turn.
 */
export default function Cover({ src, sizes, first = false }: { src: string; sizes: string; first?: boolean }) {
  if (src.startsWith("/uploads/")) return <Image src={src} alt="" fill sizes={sizes} preload={first} />;
  // eslint-disable-next-line @next/next/no-img-element -- external URLs are not allowed through the optimiser
  return <img src={src} alt="" loading={first ? "eager" : "lazy"} decoding="async" />;
}
