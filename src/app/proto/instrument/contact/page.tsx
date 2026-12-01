import type { Metadata } from "next";
import ContactForm from "../_components/ContactForm";
import { DemoButton } from "../_components/DemoModal";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section>
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 pt-16 pb-28 sm:px-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 lg:pt-24">
        <div>
          <p className="label rise text-(--signal)">Contact</p>
          <h1 className="h1 rise mt-6 max-w-[13ch]" style={{ animationDelay: "70ms" }}>
            Talk to the person who built it.
          </h1>
          <p className="rise mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-(--text-2)" style={{ animationDelay: "150ms" }}>
            Growmerce is founder-led. The person who writes the code reads this inbox, and if Growsearch isn&apos;t right
            for your store, we&apos;ll say so.
          </p>
          <dl className="rise mono mt-10 grid gap-4 border-t border-(--hair) pt-6 text-[13.5px]" style={{ animationDelay: "230ms" }}>
            <div className="flex justify-between gap-6">
              <dt className="text-(--muted)">EMAIL</dt>
              <dd>
                <a href="mailto:hello@growmerce.ai" className="link">
                  hello@growmerce.ai
                </a>
              </dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-(--muted)">DEMO STORE</dt>
              <dd>
                <DemoButton source="contact" className="link">
                  Get the password
                </DemoButton>
              </dd>
            </div>
          </dl>
        </div>
        <div className="rise" style={{ animationDelay: "200ms" }}>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
