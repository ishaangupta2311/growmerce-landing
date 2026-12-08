import "server-only";

/**
 * The one place this site hands a message to Resend.
 *
 * The same account, verified domain and variable names the Growsearch app
 * sends its merchant email with (`app/merchant-email.server.js` there), so the
 * two deployments are configured the same way: `RESEND_API_KEY`, `EMAIL_FROM`
 * and, optionally, `EMAIL_REPLY_TO`.
 *
 * Failures come back as values. The caller is a webhook with a few seconds to
 * answer, and what it does about a message that did not go is its decision.
 * Nothing here logs the recipient: an address belongs in the `to` field and in
 * no log line.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/**
 * Supabase gives an auth hook five seconds in total, and a hook that times out
 * fails the sign-up it was called for. Four leaves room to answer.
 */
const RESEND_TIMEOUT_MS = 4_000;

export type EmailConfig = {
  apiKey: string;
  /** `Name <address@verified-domain>`. The domain must be verified in Resend. */
  from: string;
  replyTo: string | null;
};

export function emailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;

  return { apiKey, from, replyTo: process.env.EMAIL_REPLY_TO?.trim() || null };
}

export type OutgoingEmail = {
  to: string | string[];
  cc?: string[];
  subject: string;
  html: string;
  text: string;
  /** Files, their content base64-encoded. Resend takes up to 40 MB in all. */
  attachments?: { filename: string; content: string; contentType?: string }[];
  /** Makes a retried send a no-op at Resend rather than a second email. */
  idempotencyKey?: string;
  /** Longer than the default for a caller that is not an auth hook, such as an email carrying files. */
  timeoutMs?: number;
};

export type SendOutcome =
  | { ok: true; id: string | null }
  | { ok: false; reason: "not_configured" | "unreachable" | "rejected"; detail: string; status?: number };

export async function sendEmail(message: OutgoingEmail): Promise<SendOutcome> {
  const config = emailConfig();
  if (!config) {
    return { ok: false, reason: "not_configured", detail: "RESEND_API_KEY or EMAIL_FROM is unset" };
  }

  let response: Response;
  try {
    response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        ...(message.idempotencyKey ? { "Idempotency-Key": message.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: config.from,
        to: Array.isArray(message.to) ? message.to : [message.to],
        ...(message.cc?.length ? { cc: message.cc } : {}),
        subject: message.subject,
        html: message.html,
        text: message.text,
        ...(message.attachments?.length
          ? {
              attachments: message.attachments.map((file) => ({
                filename: file.filename,
                content: file.content,
                ...(file.contentType ? { content_type: file.contentType } : {}),
              })),
            }
          : {}),
        ...(config.replyTo ? { reply_to: config.replyTo } : {}),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(message.timeoutMs ?? RESEND_TIMEOUT_MS),
    });
  } catch (err) {
    const why = err instanceof Error ? err.name : "unknown";
    return { ok: false, reason: "unreachable", detail: why };
  }

  const body = (await response.json().catch(() => null)) as { id?: string; message?: string } | null;
  if (!response.ok) {
    return {
      ok: false,
      reason: "rejected",
      status: response.status,
      detail: `${response.status}: ${(body?.message ?? "no detail").slice(0, 160)}`,
    };
  }
  return { ok: true, id: body?.id ?? null };
}
