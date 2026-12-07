import type { Metadata } from "next";
import ContactForm from "../_components/ContactForm";
import Reveal from "../_components/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to the person who built Growsearch. If it's not a fit, we'll say so.",
};

export default function ContactPage() {
  return (
    <section className="wrap pt-16 pb-24 max-md:pt-10 max-md:pb-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <p className="eyebrow rise text-(--green)">Contact</p>
          <h1 className="h1 rise mt-5" style={{ animationDelay: "60ms" }}>
            Talk to the person who <em>built</em> it.
          </h1>
          <p className="lede rise mt-5 max-w-[40ch]" style={{ animationDelay: "120ms" }}>
            Growmerce is founder-led. The person who writes the code reads this form. If it&apos;s not a fit for your
            store, the reply will say so.
          </p>
          <Reveal className="mt-8 border-t border-(--line) pt-6 text-[14.5px] text-(--ink-2)" delay={200}>
            <p>Send your store URL and roughly what share of sessions use search, and you get an honest verdict before any call.</p>
          </Reveal>
        </div>
        <div className="rise-panel relative" style={{ animationDelay: "200ms" }}>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
