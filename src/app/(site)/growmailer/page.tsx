import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import { REEL_TOOLS } from "../_components/reel";
import { Sibling } from "../_tools/bits";
import Hero, { Access } from "./Hero";
import Features from "./Features";
import t from "../_tools/tools.module.css";
import m from "./mailer.module.css";

export const metadata: Metadata = pageMetadata({
  title: "GrowMailer for email campaigns and newsletters",
  description: "Design emails with a drag-and-drop editor and templates, set up automations, run A/B tests, read campaign reports and organise subscribers into lists and segments. Get early access to GrowMailer.",
  path: "/growmailer",
  image: {
    url: "/og/growmailer.jpg",
    width: 1200,
    height: 630,
    alt: "GrowMailer. One email. Many inboxes. An illustrated newsletter in an open plum envelope.",
  },
});

const work = REEL_TOOLS.find((tool) => tool.key === "work")!;

export default function GrowMailer() {
  return (
    <div className={`${t.page} ${serif.variable} ${m.mailer}`}>
      <Hero />
      <Features />
      <section className={m.close} data-em-tone="bone">
        <p className={m.index}>GrowMailer <span>Early access</span></p>
        <h2>Be one of the first <em>to send.</em></h2>
        <Access />
        <div className={m.next}>
          <Sibling to={work.href} name={work.name} line={work.line}
            art={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={work.art} alt="" loading="lazy" width={384} height={384} />
            } />
        </div>
      </section>
    </div>
  );
}
