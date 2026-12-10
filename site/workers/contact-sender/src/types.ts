/** The validated enquiry the Pages Function forwards. Topic is the form's topic value. */
export interface SenderPayload {
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
}

interface EmailAddress {
  email: string;
  name: string;
}

/** The structured message this Worker asks Email Service to send. */
export interface OutgoingEmail {
  to: string;
  from: EmailAddress;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}

/** The subset of the `send_email` binding this Worker uses. */
export interface SendEmailBinding {
  send(message: OutgoingEmail): Promise<{ messageId: string }>;
}

/** The Workers Rate Limiting binding: counts calls per key. */
export interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  EMAIL: SendEmailBinding;
  /** Receiving address, set as a secret. Never written in the repository. */
  CONTACT_TO?: string;
  /** Per-visitor limit. Optional: without it delivery still works. */
  RATE_LIMIT?: RateLimitBinding;
}

/** Stable codes the Worker answers with. */
export type SenderError =
  | 'method-not-allowed'
  | 'unsupported-media-type'
  | 'too-large'
  | 'invalid-message'
  | 'rate-limited'
  | 'not-configured'
  | 'send-failed'
  | 'send-timeout';

export type Result<T> = { ok: true; value: T } | { ok: false; error: SenderError };
