// Paid notes pack catalogue: pure logic only, no env, no I/O.
// Mirrors lib/paper/printAccess.ts: the server decides price and shape,
// the client only names a pack and subjects. Amounts are never trusted
// from the client.

import { notesSubject } from "./subjects";

export type NotesPackCode = "single" | "three";
export type NotesLanguage = "zh" | "en";

export interface NotesSelection {
  subject: string;
  language: NotesLanguage;
}

export interface NotesProduct {
  code: NotesPackCode;
  subjectCount: number;
  amountCents: number;
  currency: "hkd";
  priceEnv: string;
  nameZh: string;
  nameEn: string;
}

export const NOTES_PRODUCTS: Record<NotesPackCode, NotesProduct> = {
  single: {
    code: "single",
    subjectCount: 1,
    amountCents: 3900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_SINGLE",
    nameZh: "DSE Level Up 筆記整理列印包（單科）",
    nameEn: "DSE Level Up Notes Print Pack (1 subject)",
  },
  three: {
    code: "three",
    subjectCount: 3,
    amountCents: 9900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_THREE",
    nameZh: "DSE Level Up 筆記整理列印包（三科）",
    nameEn: "DSE Level Up Notes Print Pack (3 subjects)",
  },
};

// Subject ids are lowercase slugs (e.g. "biology", "chinese-history").
// The slug shape also keeps Stripe metadata encoding unambiguous.
const SUBJECT_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export type SelectionResult =
  | { ok: true; product: NotesProduct; selections: NotesSelection[] }
  | { ok: false; error: string };

// Validate a checkout request body against the launched-subject whitelist.
// allowedSubjects comes from PAID_NOTES_SUBJECTS; empty means nothing is
// on sale, so every checkout is refused.
export function validateSelection(
  input: unknown,
  allowedSubjects: readonly string[],
): SelectionResult {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "invalid_request" };
  }
  const body = input as Record<string, unknown>;
  const pack = body.pack;
  if (pack !== "single" && pack !== "three") {
    return { ok: false, error: "invalid_pack" };
  }
  const product = NOTES_PRODUCTS[pack];
  const raw = body.selections;
  if (!Array.isArray(raw) || raw.length !== product.subjectCount) {
    return { ok: false, error: "invalid_selection_count" };
  }
  const allowed = new Set(allowedSubjects);
  const seen = new Set<string>();
  const selections: NotesSelection[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "invalid_selection" };
    }
    const { subject, language } = item as Record<string, unknown>;
    if (typeof subject !== "string" || !SUBJECT_RE.test(subject)) {
      return { ok: false, error: "invalid_subject" };
    }
    if (language !== "zh" && language !== "en") {
      return { ok: false, error: "invalid_language" };
    }
    if (!allowed.has(subject)) {
      return { ok: false, error: "subject_not_on_sale" };
    }
    const meta = notesSubject(subject);
    if (!meta) {
      return { ok: false, error: "invalid_subject" };
    }
    // Single-language subjects only sell their answering-language edition;
    // a bilingual subject accepts either as the preferred edition and the
    // grant expands to both (see expandGrantSelections).
    if (!meta.languages.includes(language)) {
      return { ok: false, error: "language_not_available" };
    }
    if (seen.has(subject)) {
      return { ok: false, error: "duplicate_subject" };
    }
    seen.add(subject);
    selections.push({ subject, language });
  }
  return { ok: true, product, selections };
}

// Stripe metadata is flat strings (max 500 chars per value). Selections
// encode as "biology:zh,chemistry:en"; subject slugs contain no ":" or
// "," so decoding is exact.
export function encodeSelections(selections: readonly NotesSelection[]): string {
  return selections.map((s) => `${s.subject}:${s.language}`).join(",");
}

export function decodeSelections(value: unknown): NotesSelection[] | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 500) {
    return null;
  }
  const selections: NotesSelection[] = [];
  const seen = new Set<string>();
  for (const part of value.split(",")) {
    const [subject, language, extra] = part.split(":");
    if (
      extra !== undefined ||
      !subject ||
      !SUBJECT_RE.test(subject) ||
      (language !== "zh" && language !== "en") ||
      seen.has(subject)
    ) {
      return null;
    }
    seen.add(subject);
    selections.push({ subject, language });
  }
  return selections;
}

export interface NotesCheckoutSessionLike {
  mode?: string | null;
  payment_status?: string | null;
  currency?: string | null;
  amount_total?: number | null;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
}

export type CheckoutValidation =
  | {
      ok: true;
      product: NotesProduct;
      userId: string;
      selections: NotesSelection[];
      version: string;
    }
  | { ok: false; error: string };

// Webhook-side validation of a completed Checkout Session. Everything the
// entitlement grant depends on is re-checked against server constants:
// kind, pack, amount, currency, payment status, user binding, selection
// count. The launched-subject whitelist is deliberately NOT re-checked
// here: a paid order must still be fulfilled if the whitelist changed
// between checkout and webhook delivery.
export function validateNotesCheckout(
  session: NotesCheckoutSessionLike,
): CheckoutValidation {
  const metadata = session.metadata ?? {};
  if (metadata.kind !== "notes_pack") {
    return { ok: false, error: "wrong_kind" };
  }
  const pack = metadata.pack;
  if (pack !== "single" && pack !== "three") {
    return { ok: false, error: "invalid_pack" };
  }
  const product = NOTES_PRODUCTS[pack];
  if (session.mode !== "payment") {
    return { ok: false, error: "invalid_mode" };
  }
  if (session.payment_status !== "paid") {
    return { ok: false, error: "not_paid" };
  }
  if (session.currency !== product.currency) {
    return { ok: false, error: "invalid_currency" };
  }
  if (session.amount_total !== product.amountCents) {
    return { ok: false, error: "amount_mismatch" };
  }
  const userId = metadata.user_id;
  if (!isUuid(userId) || session.client_reference_id !== userId) {
    return { ok: false, error: "user_mismatch" };
  }
  const selections = decodeSelections(metadata.selections);
  if (!selections || selections.length !== product.subjectCount) {
    return { ok: false, error: "invalid_selections" };
  }
  const version = metadata.version;
  if (typeof version !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(version)) {
    return { ok: false, error: "invalid_version" };
  }
  return { ok: true, product, userId, selections, version };
}

// Entitlements actually granted for a paid selection. Bilingual subjects
// include both editions at no extra charge (product definition,
// 2026-12-16 plan); single-language subjects grant only their own edition.
// Checkout availability and already-owned checks use the same expansion so
// the shop never sells half a pack or charges twice for one edition.
export function expandGrantSelections(
  selections: readonly NotesSelection[],
): NotesSelection[] {
  const expanded: NotesSelection[] = [];
  for (const selection of selections) {
    const meta = notesSubject(selection.subject);
    const languages = meta ? meta.languages : [selection.language];
    for (const language of languages) {
      expanded.push({ subject: selection.subject, language });
    }
  }
  return expanded;
}
