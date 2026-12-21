import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import Hero, { Access } from "./Hero";
import Build from "./Build";
import Cart from "./Cart";
import { Asked, Rest } from "./Sections";
import t from "../_tools/tools.module.css";
import m from "./mailer.module.css";

export const metadata: Metadata = pageMetadata({
  title: "GrowMailer: email marketing for online stores",
  description: "Email marketing for your online store: a drag-and-drop editor with templates, ready-made automations, signup forms and popups, segments, A/B tests and reports. Get early access to GrowMailer.",
  path: "/growmailer",
  image: {
    url: "/og/growmailer.jpg",
    width: 1200,
    height: 630,
    alt: "GrowMailer. One email. Many inboxes. An illustrated newsletter in an open plum envelope.",
  },
});

export default function GrowMailer() {
  return (
    <div className={`${t.page} ${serif.variable} ${m.mailer}`}>
      <Hero />
      <Build />
      <Cart />
      <Rest />
      <Asked />
      <section className={m.close} data-em-tone="bone">
        <p className={m.eyebrow}>GrowMailer <span>Early access</span></p>
        <h2>Be one of the first <em>to send.</em></h2>
        <Access />
      </section>
    </div>
  );
}
