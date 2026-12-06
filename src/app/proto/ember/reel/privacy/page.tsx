import type { Metadata } from "next";
import PrivacyDoc from "@/components/site/PrivacyDoc";
import Live from "../_live/Live";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Growsearch collects from shoppers and merchants, what growmerce.ai collects from visitors, why, who processes it, and how long it is kept.",
};

/* The live privacy policy in the Ember shell. */
export default function ReelPrivacy() {
  return (
    <Live>
      <PrivacyDoc bare />
    </Live>
  );
}
