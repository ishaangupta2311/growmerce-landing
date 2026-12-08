/** Invoice shapes shared by pages, actions and client components. Client-safe. */

export type InvoiceSettings = {
  sellerName: string;
  sellerDetails: string;
  note: string;
  prefix: string;
  emailOn: boolean;
  emailTo: string[];
  emailCc: string[];
};

export const DEFAULT_SETTINGS: InvoiceSettings = {
  sellerName: "",
  sellerDetails: "",
  note: "",
  prefix: "GM",
  emailOn: false,
  emailTo: [],
  emailCc: [],
};

export type InvoiceKind = "subscription" | "usage" | "one_time";

export type Invoice = {
  id: number;
  number: string;
  transactionId: string;
  /** ISO. */
  chargedAt: string;
  appId: string;
  appName: string;
  shopDomain: string;
  storeName: string;
  kind: InvoiceKind;
  description: string;
  currency: string;
  gross: number;
  net: number | null;
  sellerName: string;
  sellerDetails: string;
  note: string;
  /** The store's address lines, from the app it uses. Null until known; empty when the app has none. */
  buyerAddress: string[] | null;
};

export type Mailing = {
  /** "2026-11". */
  month: string;
  status: "sending" | "sent" | "failed" | "unsure";
  attemptedAt: string;
  sentAt: string | null;
  recipients: string | null;
  invoices: number | null;
  error: string | null;
};
