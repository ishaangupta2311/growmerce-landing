import type { Metadata } from "next";
import { Suspense } from "react";
import PreviewStage from "@/app/try/components/PreviewStage";
import { serif } from "../../_components/fonts";
import { Slate } from "../../_tools/bits";
import t from "../../_tools/tools.module.css";
import c from "./preview.module.css";

export const metadata: Metadata = {
  title: "Your Growsearch preview",
  /* One visitor's storefront, behind a fifteen-minute token: there is nothing
     here worth indexing and a stale copy in a result page would be worse than
     nothing. */
  robots: { index: false, follow: false },
};

/* What /try's form opens: the visitor's own storefront with Growsearch drawn
   on it, in the reel's daylight. The stage and everything it does are
   src/app/try/components. */
export default function TryPreviewPage() {
  return (
    <div className={`${serif.variable} ${t.page}`}>
      <section className={c.page} data-em-tone="bone">
        <div className={t.wrap}>
          <div className={c.head}>
            <Slate>Live preview</Slate>
            <h1 className={`${t.h2} ${c.h}`}>
              Growsearch, drawn on <em>your storefront</em>
            </h1>
          </div>

          {/* PreviewStage reads `store` and `t` from the query string, so it
              is client-rendered; everything above it is not. */}
          <Suspense fallback={<div aria-hidden className={c.wait} />}>
            <PreviewStage />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
