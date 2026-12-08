"use client";

import Link from "next/link";
import { useActionState } from "react";

import { requestPasswordReset, type FormState } from "@/app/affiliates/actions";

import { Field } from "../reel/Field";
import FormBanner from "../reel/FormBanner";
import Submit from "../reel/Submit";
import r from "../reel/reel.module.css";

export default function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, undefined);

  return (
    <form action={action} className={r.form}>
      <FormBanner state={state} />

      <Field name="email" label="Email" type="email" required autoComplete="email" />

      <Submit pendingLabel="Sending…">Email me a reset link</Submit>

      <p className={r.formFoot} data-centre>
        <Link href="/affiliates/login" className={r.link}>
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
