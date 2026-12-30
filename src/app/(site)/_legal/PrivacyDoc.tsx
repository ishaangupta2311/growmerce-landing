import LegalDoc, { type LegalSection } from "./LegalDoc";

/* The privacy policy, without its page: /privacy lays it out (LegalDoc). */
const CONTACT = "admin@growmerce.ai";

/* The owner's policy (Dec 14, 2026), word for word (the page numbers the
   sections itself). The WooCommerce section
   is kept from the policy before it: the plugin is on sale, and what it
   sends, and who takes its payments, is said nowhere else. */
const SECTIONS: LegalSection[] = [
  {
    id: "information-we-collect",
    heading: "Information We Collect",
    body: [
      "The information we collect depends on how you interact with Growmerce.",
      {
        list: [
          <>
            <strong>Information You Provide:</strong> When you contact us, request a demonstration, or enquire about partnerships, we collect your name, email, contact number, company name, store URL, and any information included in your message.
          </>,
          <>
            <strong>Website Information:</strong> When you visit the website, we may gather information such as your IP address, browser type, device information, pages visited, referral sources, and website interactions through server logs and analytics technologies.
          </>,
          <>
            <strong>Merchant Information:</strong> When you install Growsearch, we process information required to provide the service, including your store domain, product catalog details, search configurations, and relevant Shopify integration information.
          </>,
          <>
            <strong>Shopper Search Information:</strong> When shoppers use Growsearch on participating stores, we collect search queries, displayed results, product clicks, add-to-cart activity, response times, and randomly generated visitor and session identifiers. Growsearch does not collect or store shoppers’ names, email addresses, phone numbers, postal addresses, or IP addresses through its search activity.
          </>,
        ],
      },
    ],
  },
  {
    id: "how-we-use-information",
    heading: "How We Use Information",
    body: [
      "We use collected information to:",
      {
        list: [
          "Provide, maintain, and improve Growmerce products and services.",
          "Respond to inquiries, demonstration requests, and partnership communications.",
          "Understand search activity and provide merchants with performance analytics.",
          "Improve product relevance, functionality, and user experience.",
          "Monitor security, prevent misuse, and resolve technical issues.",
          "Meet legal, regulatory, and contractual obligations.",
        ],
      },
      "We do not sell personal information.",
    ],
  },
  {
    id: "how-growsearch-processes-data",
    heading: "How Growsearch Processes Data",
    body: [
      "Growsearch processes search information to understand shopper queries, retrieve relevant products, and provide merchants with search analytics.",
      "Search activity may be associated with randomly generated visitor and session identifiers. Purchase attribution records may include order identifiers, product identifiers, quantities, and purchase totals, but exclude shoppers’ names, addresses, and payment details.",
      "Growsearch also offers optional personalization using recent Shopify order history. This feature is turned off by default and requires merchant authorization. When enabled, we process relevant information in memory and hold it in a short-lived cache for no more than ten minutes. It is not stored in Growsearch’s database or search index.",
    ],
  },
  {
    id: "data-sharing",
    heading: "Data Sharing and Third-Party Services",
    body: [
      "We work with trusted service providers to operate our products and infrastructure.",
      "Our current Growsearch providers include:",
      {
        list: [
          <>
            <strong>OpenRouter:</strong> Processes product information and shopper queries for search-related functionality.
          </>,
          <>
            <strong>Pinecone:</strong> Stores numerical representations of product catalog information used for search.
          </>,
          <>
            <strong>Render:</strong> Provides application hosting and database infrastructure.
          </>,
        ],
      },
      "We may also use providers for website hosting, communications, analytics, and security. These providers process information as necessary to provide their services.",
      "We may disclose information when required by law, to protect our rights, or as part of a business merger, acquisition, or restructuring.",
    ],
  },
  {
    id: "cookies",
    heading: "Cookies and Similar Technologies",
    body: [
      "Our website may use cookies, browser storage, and similar technologies to maintain functionality, understand website usage, improve performance, and support security.",
      "You can manage certain cookies through your browser settings or available cookie preference tools. Turning off some cookies may affect website functionality.",
    ],
  },
  {
    id: "retention-and-security",
    heading: "Data Retention and Security",
    body: [
      "We retain information only for as long as necessary to provide our services, fulfill business purposes, and meet applicable legal requirements.",
      "When a merchant uninstalls Growsearch, its associated store data is scheduled for deletion and permanently erased within 30 days. Reinstallation within this period cancels the scheduled deletion.",
      "Optional order-history information used for personalization is held in a short-lived cache for no more than ten minutes.",
      "We use security measures including encryption in transit and at rest, restricted production access, multi-factor authentication, and access logging. However, no electronic storage or transmission method can guarantee absolute security.",
    ],
  },
  {
    id: "your-privacy-rights",
    heading: "Your Privacy Rights",
    body: [
      "Depending on applicable privacy laws and your location, you may have the right to:",
      {
        list: [
          "Request access to your personal information.",
          "Correct inaccurate information.",
          "Request deletion of personal information.",
          "Object to or restrict certain processing.",
          "Request a copy of your information where applicable.",
          "Withdraw consent where processing relies on consent.",
        ],
      },
      <>
        To exercise applicable rights, contact us at <a href={`mailto:${CONTACT}?subject=Privacy%20Request`}>{CONTACT}</a> with the subject line “Privacy Request.”
      </>,
      "If you are a shopper using a merchant’s store, please contact the merchant directly for requests relating to your customer information. We will handle applicable requests forwarded to us through Shopify.",
    ],
  },
  {
    id: "international-transfers",
    heading: "International Data Transfers",
    body: ["Our service providers may process or store information in countries outside your country of residence. Where required, we use appropriate contractual and legal safeguards for international data transfers."],
  },
  {
    id: "third-party-websites",
    heading: "Third-Party Websites and Policy Updates",
    body: [
      "Our website may contain links to third-party websites and services. Their privacy practices are governed by their own policies, which we encourage you to review.",
      "We may update this Privacy Policy as our business, products, or legal requirements change. Updates will be reflected on this page with a revised “Last Updated” date.",
    ],
  },
  {
    id: "contact",
    heading: "Contact Us",
    body: [
      "If you have questions about this Privacy Policy or how we handle information, contact us:",
      <>
        Growmerce Website: <a href="https://www.growmerce.ai/">https://www.growmerce.ai/</a>
        <br />
        Email: <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
      </>,
    ],
  },
  {
    id: "woocommerce",
    heading: "Growsearch for WooCommerce",
    body: [
      "The sections above describe Growsearch on Shopify. On WooCommerce, the plugin sends public product details, images and store address after you connect. AI search sends shopper queries. Optional follow-up questions include recent messages and product facts. OpenRouter processes embeddings and answers, and Pinecone stores product vectors. The plugin sends no shopper accounts, orders, cart data or payment credentials to Growsearch.",
      "The full search panel stores recent queries, tips and session state in the browser. Request limits use short-lived network address hashes in WordPress. The service keeps the synced catalogue, connection key hash and monthly usage. Removing the plugin clears local settings. Contact admin@growmerce.ai for remote deletion.",
      "Supabase handles email sign-in. PayPal handles payment approval and recurring charges. Growmerce receives payment events and stores your account identifier, store address, plan, subscription and payment identifiers, payment dates and status to provide access, manage cancellations and handle reversals.",
    ],
  },
];

export default function PrivacyDoc() {
  return (
    <LegalDoc
      title={
        <>
          Privacy <em>Policy</em>
        </>
      }
      updated="December 14, 2026"
      intro={
        <>
          At Growmerce, we respect your privacy and take the protection of personal information seriously. This Privacy Policy tells you how we collect, use, store, and share information when you visit our website, contact us, or use our products and
          services.
          <br />
          <br />
          By using our website, you acknowledge the practices described in this policy.
        </>
      }
      sections={SECTIONS}
    />
  );
}
