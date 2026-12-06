import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import PrivacyDoc from "@/components/site/PrivacyDoc";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What Growsearch collects from shoppers and merchants, what growmerce.ai collects from visitors, why, who processes it, and how long it is kept.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <PrivacyDoc />;
}
