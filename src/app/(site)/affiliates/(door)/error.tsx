"use client";

import AffiliateError from "@/app/affiliates/error";

/* The sign-in and application pages fail the way the dashboard does, with
   the same words; this boundary shows them in the site's shell, under its nav. */
export default function DoorError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <AffiliateError {...props} underNav />;
}
