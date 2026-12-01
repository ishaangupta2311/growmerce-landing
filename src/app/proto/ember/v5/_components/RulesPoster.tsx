import GrowmerceMark from "@/components/proto/GrowmerceMark";
import { Line, Plate } from "./bits";
import { RULES } from "./copy";
import Poster from "./Poster";
import c from "../v5.module.css";

/** Poster 4: how Growmerce builds, as four lines you could read from across the street. */
export default function RulesPoster() {
  return (
    <Poster tone="orange" className={c.rules} label="House rules">
      <Plate no="04" title={<h2 className={c.plateH}>House rules</h2>} right="How we build every app" />
      <GrowmerceMark className={c.rulesMark} />
      <ol className={c.rulesList}>
        {RULES.map((r, i) => (
          <li key={r.rule} className={c.ruleRow}>
            <span className={c.ruleNo}>0{i + 1}</span>
            <span className={`${c.cond} ${c.rule}`}>
              <Line i={i}>{r.rule}</Line>
            </span>
            <span className={c.ruleNote}>{r.note}</span>
          </li>
        ))}
      </ol>
    </Poster>
  );
}
