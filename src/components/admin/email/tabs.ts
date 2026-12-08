/** The Merchant email page's tabs, in order. Shared by the page (to read ?tab=) and the tab bar. */
export const EMAIL_TABS = ["automatic", "campaigns", "stores", "alerts"] as const;

export type EmailTab = (typeof EMAIL_TABS)[number];

export function isEmailTab(value: unknown): value is EmailTab {
  return EMAIL_TABS.some((tab) => tab === value);
}
