import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { serif } from "../_components/fonts";
import Hero, { Access } from "./Hero";
import Editor from "./Editor";
import { Audience, Subjects } from "./Campaign";
import t from "../_tools/tools.module.css";
import m from "./mailer.module.css";

export const metadata: Metadata = pageMetadata({
  title: "GrowMailer for email campaigns and newsletters",
  description: "Build your subscriber list, design newsletters with a drag-and-drop editor, automate welcome emails and track campaign results. Get early access to GrowMailer.",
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
      <Editor />
      <Audience />
      <Subjects />
      <section className={m.close} data-em-tone="bone">
        <h2>Start your own <em>list.</em></h2>
        <Access />
      </section>
    </div>
  );
}
