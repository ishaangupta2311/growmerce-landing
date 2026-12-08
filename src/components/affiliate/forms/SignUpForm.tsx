"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUp, type FormState } from "@/app/affiliates/actions";

import { Field, KindChoice } from "../reel/Field";
import FormBanner from "../reel/FormBanner";
import Submit from "../reel/Submit";
import r from "../reel/reel.module.css";

/**
 * The application form.
 *
 * `useActionState` keeps the typed values on the page when the action comes
 * back with a complaint — the alternative, a redirect to an error page, throws
 * away a filled-in form to tell somebody their password was too short.
 *
 * When the action returns a `notice` rather than an error it is the
 * confirmation email, and the form is replaced by it: leaving a live "Create
 * account" button under "check your email" invites a second submission that
 * Supabase will reject as already registered.
 */
export default function SignUpForm() {
  const [state, action] = useActionState<FormState, FormData>(signUp, undefined);

  if (state?.notice) {
    return (
      <div className={r.form}>
        <FormBanner state={state} />
        <p className={r.formNote}>
          Nothing arrived? It can take a minute, and it sometimes lands in spam.
          You can{" "}
          <Link href="/affiliates/login" className={r.link}>
            sign in
          </Link>{" "}
          once you have clicked the link.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={r.form}>
      <FormBanner state={state} />

      <KindChoice />

      <Field
        name="name"
        label="Your name"
        required
        autoComplete="name"
        placeholder="Priya Raman"
        hint="Who a payout is made out to."
      />
      <Field
        name="company"
        label="Agency or channel"
        required
        autoComplete="organization"
        placeholder="Northlight Studio"
        hint="What we are approving. Your own name is fine if you work alone."
      />
      <Field
        name="website"
        label="Website or channel link"
        type="url"
        placeholder="https://"
        hint="Helps us approve you faster. We look at every application by hand."
      />
      <Field
        name="email"
        label="Email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@studio.com"
      />
      <Field
        name="password"
        label="Password"
        type="password"
        required
        autoComplete="new-password"
        hint="At least 8 characters."
      />

      <Submit pendingLabel="Creating your account…">Create my account</Submit>

      <p className={r.formFoot} data-centre>
        Already applied?{" "}
        <Link href="/affiliates/login" className={r.link}>
          Sign in
        </Link>
      </p>
    </form>
  );
}
