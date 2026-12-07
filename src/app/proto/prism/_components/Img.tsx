/* eslint-disable @next/next/no-img-element */
import type { ComponentProps } from "react";

/** A plain <img>: the catalogue cut-outs and Sol's renders are static files sized by CSS. */
export default function Img(props: ComponentProps<"img">) {
  return <img alt="" {...props} />;
}
