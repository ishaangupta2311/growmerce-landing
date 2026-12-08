/**
 * The affiliate pages' form controls, in the site's Reel Light look.
 *
 * The wiring is `../Field`'s, which the admin still uses and which explains
 * it: an id from `useId` rather than the field's name (names repeat on a
 * page, ids must not), `htmlFor` pointing at it, and the hint tied to the
 * control with `aria-describedby` so it is heard before typing, not after.
 */

import { useId } from "react";

import r from "./reel.module.css";

type Common = {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  defaultValue?: string;
};

function Shell({
  id,
  label,
  hint,
  required,
  children,
}: Common & { id: string; children: React.ReactNode }) {
  return (
    <div className={r.field}>
      <label htmlFor={id} className={r.label}>
        {label}
        {!required && <span className={r.optional}>optional</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className={r.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function Field({
  type = "text",
  placeholder,
  autoComplete,
  ...common
}: Common & { type?: string; placeholder?: string; autoComplete?: string }) {
  const id = useId();
  return (
    <Shell {...common} id={id}>
      <input
        id={id}
        name={common.name}
        type={type}
        required={common.required}
        defaultValue={common.defaultValue}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-describedby={common.hint ? `${id}-hint` : undefined}
        className={r.input}
      />
    </Shell>
  );
}

export function TextArea({
  rows = 4,
  placeholder,
  ...common
}: Common & { rows?: number; placeholder?: string }) {
  const id = useId();
  return (
    <Shell {...common} id={id}>
      <textarea
        id={id}
        name={common.name}
        rows={rows}
        required={common.required}
        defaultValue={common.defaultValue}
        placeholder={placeholder}
        aria-describedby={common.hint ? `${id}-hint` : undefined}
        className={r.input}
      />
    </Shell>
  );
}

export function Select({
  options,
  ...common
}: Common & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <Shell {...common} id={id}>
      <select
        id={id}
        name={common.name}
        required={common.required}
        defaultValue={common.defaultValue}
        aria-describedby={common.hint ? `${id}-hint` : undefined}
        className={r.input}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Shell>
  );
}

/**
 * The agency-or-creator choice, as two cards rather than a dropdown.
 *
 * It decides how the person is paid — once per store, or every month that store
 * stays — and it is not editable afterwards without us doing it by hand. A
 * choice with those consequences should state them at the point it is made,
 * which a `<select>` has nowhere to put.
 *
 * Still a radio group underneath, so it works without JavaScript, arrow-keys
 * correctly, and submits as one field.
 */
export function KindChoice({
  name = "kind",
  defaultValue = "agency",
}: {
  name?: string;
  defaultValue?: string;
}) {
  const options = [
    {
      value: "agency",
      title: "Web-dev agency",
      body: "You build and look after stores. You earn on every payment a store you referred makes, for as long as it stays subscribed.",
    },
    {
      value: "influencer",
      title: "Creator or influencer",
      body: "You send merchants our way. You earn a one-off share of the first payment from every store you bring.",
    },
  ];

  return (
    <fieldset className={r.kind}>
      <legend className={r.label}>How are you joining?</legend>
      <div className={r.kindGrid}>
        {options.map((option) => (
          <label key={option.value} className={r.kindCard}>
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={option.value === defaultValue}
            />
            <p className={r.kindTitle}>{option.title}</p>
            <p className={r.kindBody}>{option.body}</p>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
