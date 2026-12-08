import r from "./reel.module.css";

/**
 * The strip a form uses to say what went wrong, or that it worked.
 *
 * `role="alert"` on the failure and `role="status"` on the success, which is
 * the difference between interrupting a screen reader and waiting its turn. A
 * message that appears where somebody was already looking is worth nothing to
 * the person who cannot see it appear.
 */
export default function FormBanner({ state }: { state?: { error?: string; notice?: string } }) {
  if (!state?.error && !state?.notice) return null;

  const failed = Boolean(state.error);

  return (
    <p role={failed ? "alert" : "status"} data-kind={failed ? "error" : "notice"} className={r.banner}>
      {state.error ?? state.notice}
    </p>
  );
}
