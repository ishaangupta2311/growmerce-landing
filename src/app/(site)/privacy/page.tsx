import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import PrivacyDoc from "../_legal/PrivacyDoc";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What Growsearch collects from shoppers and merchants, what growmerce.ai collects from visitors, why, who processes it, and how long it is kept.",
  path: "/privacy",
});

/* The privacy policy, in the reel's daylight (see ../_legal). */
export default function ReelPrivacy() {
  return <PrivacyDoc />;
}
