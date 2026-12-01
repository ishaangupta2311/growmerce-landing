import Reveal from "./Reveal";

/** S2. A quiet beat between two loud ones: two numbers, no counting. */
export default function TwoNumbers() {
  return (
    <section className="deep mt-24 border-y border-(--line) max-md:mt-16">
      <div className="wrap">
        <div className="grid md:grid-cols-2">
          <Reveal className="flex flex-col justify-center py-10 pr-12 md:min-h-[200px]">
            <p className="serif text-[clamp(64px,8vw,96px)] leading-none tracking-[-0.02em]">1 in 3</p>
            <p className="mt-2 text-[15px] text-(--ink-2)">searches end in nothing</p>
            <p className="mono mt-2.5 text-[12px] tracking-[0.02em] text-(--ink-3)">industry average</p>
          </Reveal>
          <Reveal delay={80} className="flex flex-col justify-center border-t border-(--line) py-10 md:min-h-[200px] md:border-t-0 md:border-l md:pl-12">
            <p className="serif text-[clamp(64px,8vw,96px)] leading-none tracking-[-0.02em]">2–3×</p>
            <p className="mt-2 text-[15px] text-(--ink-2)">more often, shoppers who search convert</p>
            <p className="mono mt-2.5 text-[12px] tracking-[0.02em] text-(--ink-3)">typical, searching vs non-searching sessions</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
