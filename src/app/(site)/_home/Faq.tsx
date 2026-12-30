import { GROWMERCE_FAQ } from "@/lib/faqs";
import Questions from "../_tools/Faq";
import Slate from "./Slate";

/** Scene 06: the eight things people ask first. */
export default function Faq() {
  return (
    <Questions
      id="sc-faq"
      slate={<Slate n="06">Questions</Slate>}
      title={
        <>
          Frequently Asked <em>Questions</em>
        </>
      }
      items={GROWMERCE_FAQ}
    />
  );
}
