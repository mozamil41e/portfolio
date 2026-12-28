/** The texts the contact form needs in the browser. Sending only these keeps
 * the translation library out of what visitors download. */
export const CONTACT_LABELS = [
  "name", "email", "message", "send", "sending", "sentTitle", "sentText", "again", "invalidName", "invalidEmail", "invalidText", "limited", "failed",
] as const;

export type ContactLabels = Record<(typeof CONTACT_LABELS)[number], string>;
