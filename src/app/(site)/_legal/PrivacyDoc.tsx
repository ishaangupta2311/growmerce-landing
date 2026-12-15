import LegalDoc, { type LegalSection } from "./LegalDoc";

/* The privacy policy, without its page: /privacy lays it out (LegalDoc). */
const CONTACT = "admin@growmerce.ai";

/* The app sections are reproduced from the policy published with the Shopify
   listing. Wording is unchanged apart from naming the app Growsearch on first
   mention and routing contact through the Growmerce address rather than a
   personal one. `website-data` is ours, not Shopify's: the listing policy
   covers the app, and the demo-store gate collects an address on this site. */
const SECTIONS: LegalSection[] = [
  {
    id: "woocommerce",
    heading: "Growsearch for WooCommerce",
    body: [
      "The following Shopify app sections describe Shopify stores. On WooCommerce, the plugin sends public product details, images and store address after you connect. AI search sends shopper queries. Optional follow-up questions include recent messages and product facts. OpenRouter processes embeddings and answers, and Pinecone stores product vectors. The plugin sends no shopper accounts, orders, cart data or payment credentials to Growsearch.",
      "The full search panel stores recent queries, tips and session state in the browser. Request limits use short-lived network address hashes in WordPress. The service keeps the synced catalogue, connection key hash and monthly usage. Removing the plugin clears local settings. Contact admin@growmerce.ai for remote deletion.",
      "Supabase handles email sign-in. PayPal handles payment approval and recurring charges. Growmerce receives payment events and stores your account identifier, store address, plan, subscription and payment identifiers, payment dates and status to provide access, manage cancellations and handle reversals.",
    ],
  },
  {
    id: "shopper-data",
    heading: "Data collected from shoppers",
    body: [
      "When a shopper uses search on a store with Growsearch installed, the app records the search query, which results were shown, which products were clicked or added to cart, response times, and a coarse device type.",
      "This activity is linked to randomly generated visitor and session identifiers created in the browser. It is not linked to a shopper’s name, email address, phone number, or postal address, and the app does not collect or store IP addresses.",
    ],
  },
  {
    id: "order-and-customer-data",
    heading: "Order and customer data",
    body: [
      "If a merchant enables optional personalization and grants the corresponding permissions, the app reads a signed-in shopper’s recent order history from Shopify to rank familiar products higher in their results.",
      "This data is used in memory only, for the duration of the search. It is held in a short-lived cache for at most ten minutes and is never written to the app’s database or to the search index. Every read is recorded in an access log that identifies the shopper only by a one-way hash.",
      "This feature is disabled by default. When it is off, the app reads no customer or order data at all.",
    ],
  },
  {
    id: "purchase-attribution",
    heading: "Purchase attribution",
    body: [
      "To show merchants which searches lead to sales, the app records order and line item identifiers, product identifiers, quantities, and totals for purchases that began with a search. Shopper identity, addresses, and payment details are excluded.",
    ],
  },
  {
    id: "merchant-data",
    heading: "Merchant and store data",
    body: [
      "The app stores the store domain, an access token issued by Shopify, and the product catalog information needed to build the search index: titles, descriptions, images, prices, and availability.",
    ],
  },
  {
    id: "website-data",
    heading: "Email addresses collected on this website",
    body: [
      "Everything above concerns the app running on a merchant\u2019s storefront. This section concerns growmerce.ai itself.",
      "Unlocking the demo store asks for your email address. We record the address, which button you came from, and the time, and we use them to follow up with you about Growmerce. We do not sell the address, share it for advertising, or add it to any list you did not ask to be on.",
      "Any email or CRM platform we use to hold the address processes it on our behalf and is bound by the same restrictions. To have it deleted, write to the address at the bottom of this page.",
    ],
  },
  {
    id: "service-providers",
    heading: "Service providers",
    body: [
      "Search queries and product information are sent to the following processors so the app can function:",
      {
        list: [
          <>
            <strong>OpenRouter</strong>{" "}
            converts product text and images, and shopper queries, into
            the numeric representations used for search, and answers shopper
            follow-up questions about results.
          </>,
          <>
            <strong>Pinecone</strong>{" "}
            stores those numeric representations of the product catalog.
            Each store is isolated in its own namespace.
          </>,
          <>
            <strong>Render</strong>{" "}
            hosts the application and its database.
          </>,
        ],
      },
      "No shopper identity is sent to any of these providers, and the app does not sell personal data or share it for advertising.",
    ],
  },
  {
    id: "retention",
    heading: "Retention and deletion",
    body: [
      "When a merchant uninstalls the app, their data is scheduled for erasure and permanently deleted within 30 days, including search activity, attribution records, AI request records, and the store’s search index. Reinstalling within that window cancels the deletion so the store resumes with its history intact.",
      "The app also responds to Shopify’s mandatory privacy requests. On a request to delete a store’s data, all records for that store are erased. On a request to delete an individual customer’s data, there is no stored record to erase, because the app holds no data keyed to a customer; any cached order history is discarded immediately.",
    ],
  },
  {
    id: "security",
    heading: "Security",
    body: [
      "Data is encrypted in transit and at rest. Access to production systems is restricted to the app’s operator and protected by multi-factor authentication. Reads of customer data are logged. Development and production data are kept strictly separate.",
    ],
  },
  {
    id: "shopper-rights",
    heading: "Shopper rights",
    body: [
      "Shoppers should direct requests to access or delete their data to the merchant whose store they used. Shopify passes those requests to the app automatically, and the app acts on them as described above.",
    ],
  },
  {
    id: "contact",
    heading: "Contact",
    body: [
      <>
        Questions about this policy can be sent to{" "}
        <a
          href={`mailto:${CONTACT}`}
        >
          {CONTACT}
        </a>
        .
      </>,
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
      updated="September 2, 2026"
      intro={
        <>
          Growsearch, listed on the Shopify App Store as Smart Search,
          is a Shopify app that replaces a store&rsquo;s built-in search
          with AI-assisted product search and reports on how shoppers use it.
          This policy explains what the app collects, why, and how long it is
          kept, and what this website collects from the people who
          visit it.
        </>
      }
      sections={SECTIONS}
    />
  );
}
