"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signIn, type FormState } from "@/app/affiliates/actions";

import { Field } from "../reel/Field";
import FormBanner from "../reel/FormBanner";
import Submit from "../reel/Submit";
import r from "../reel/reel.module.css";

/**
 * `next` rides through as a hidden field so that signing in returns somebody to
 * the page they were trying to reach. It is validated again in the action —
 * a hidden field is a value the browser was told to send, not a value we know
 * to be ours.
 */
export default function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, undefined);

  return (
    <form action={action} className={r.form}>
      <FormBanner state={state} />

      {next && <input type="hidden" name="next" value={next} />}

      <Field name="email" label="Email" type="email" required autoComplete="email" />
      <Field
        name="password"
        label="Password"
        type="password"
        required
        autoComplete="current-password"
      />

      <Submit pendingLabel="Signing you in…">Sign in</Submit>

      <div className={r.formFoot}>
        <Link href="/affiliates/forgot" className={r.link}>
          Forgot your password?
        </Link>
        <span>
          No account?{" "}
          <Link href="/affiliates/signup" className={r.link}>
            Apply
          </Link>
        </span>
      </div>
    </form>
  );
}
