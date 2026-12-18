// Paid notes pack catalogue: pure logic only, no env, no I/O.
// Mirrors lib/paper/printAccess.ts: the server decides price and shape,
// the client only names a pack and topics. Amounts are never trusted
// Pricing (2026-12-17): HK$39 for 1 topic, HK$99 for 3 topics.
// Topics may come from one subject or mix subjects.
// from the client.

import { notesSubject } from "./subjects";

export type NotesPackCode = "single" | "three";
export type NotesLanguage = "zh" | "en";

export interface NotesSelection {
  subject: string;
  topic: string;
  language: NotesLanguage;
}

/** Stable key for one sellable topic, e.g. "math/quadratic_equations". */
export function topicKey(subject: string, topic: string): string {
  return `${subject}/${topic}`;
}

// First paid-notes batch (2026-12-18): only these 8 mathematics topics
// passed the full blind audit. Everything else stays off sale until it
// passes; tester-only gate still applies on top of this whitelist.
export const PAID_NOTES_TOPIC_WHITELIST: readonly string[] = [
  "math/basic_properties_of_circles",
  "math/equations_straight_lines",
  "math/exp_log_functions",
  "math/functions_graphs",
  "math/inequalities_linear_programming",
  "math/more_about_probability",
  "math/more_about_trigonometry",
  "math/uses_and_abuses_of_statistics",
];

export function isWhitelistedTopic(subject: string, topic: string): boolean {
  return PAID_NOTES_TOPIC_WHITELIST.includes(topicKey(subject, topic));
}

export interface NotesProduct {
  code: NotesPackCode;
  topicCount: number;
  amountCents: number;
  currency: "hkd";
  priceEnv: string;
  nameZh: string;
  nameEn: string;
}

export const NOTES_PRODUCTS: Record<NotesPackCode, NotesProduct> = {
  single: {
    code: "single",
    topicCount: 1,
    amountCents: 3900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_SINGLE",
    nameZh: "DSE Level Up 筆記整理列印包（1 個課題）",
    nameEn: "DSE Level Up Notes Print Pack (1 topic)",
  },
  three: {
    code: "three",
    topicCount: 3,
    amountCents: 9900,
    currency: "hkd",
    priceEnv: "STRIPE_NOTES_PRICE_THREE",
    nameZh: "DSE Level Up 筆記整理列印包（3 個課題）",
    nameEn: "DSE Level Up Notes Print Pack (3 topics)",
  },
};

// Subject ids are lowercase slugs (e.g. "biology", "chinese-history").
// The slug shape also keeps Stripe metadata encoding unambiguous.
const SUBJECT_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
// Topic ids match notes_files.topic slugs (e.g. "quadratic_equations").
const TOPIC_RE = /^[a-z0-9][a-z0-9_-]{0,79}$/;

export function isTopicSlug(value: unknown): value is string {
  return typeof value === "string" && TOPIC_RE.test(value);
}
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
  if (!Array.isArray(raw) || raw.length !== product.topicCount) {
    return { ok: false, error: "invalid_selection_count" };
  }
  const allowed = new Set(allowedSubjects);
  const seen = new Set<string>();
  const selections: NotesSelection[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "invalid_selection" };
    }
    const { subject, topic, language } = item as Record<string, unknown>;
    if (typeof subject !== "string" || !SUBJECT_RE.test(subject)) {
      return { ok: false, error: "invalid_subject" };
    }
    if (!isTopicSlug(topic)) {
      return { ok: false, error: "invalid_topic" };
    }
    if (language !== "zh" && language !== "en") {
      return { ok: false, error: "invalid_language" };
    }
    if (!allowed.has(subject)) {
      return { ok: false, error: "subject_not_on_sale" };
    }
    if (!isWhitelistedTopic(subject, topic)) {
      return { ok: false, error: "topic_not_on_sale" };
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
    const key = topicKey(subject, topic);
    if (seen.has(key)) {
      return { ok: false, error: "duplicate_topic" };
    }
    seen.add(key);
    selections.push({ subject, topic, language });
  }
  return { ok: true, product, selections };
}

// Stripe metadata is flat strings (max 500 chars per value). Selections
// encode as "biology:cells:zh,math:probability:en"; slugs contain no
// ":" or "," so decoding is exact.
export function encodeSelections(selections: readonly NotesSelection[]): string {
  return selections
    .map((s) => `${s.subject}:${s.topic}:${s.language}`)
    .join(",");
}

export function decodeSelections(value: unknown): NotesSelection[] | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 500) {
    return null;
  }
  const selections: NotesSelection[] = [];
  const seen = new Set<string>();
  for (const part of value.split(",")) {
    const [subject, topic, language, extra] = part.split(":");
    if (
      extra !== undefined ||
      !subject ||
      !SUBJECT_RE.test(subject) ||
      !isTopicSlug(topic) ||
      (language !== "zh" && language !== "en") ||
      seen.has(topicKey(subject, topic))
    ) {
      return null;
    }
    seen.add(topicKey(subject, topic));
    selections.push({ subject, topic, language });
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
  if (!selections || selections.length !== product.topicCount) {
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
      expanded.push({
        subject: selection.subject,
        topic: selection.topic,
        language,
      });
    }
  }
  return expanded;
}

// One entitlement row covers one topic (both editions for bilingual
// subjects). A legacy row with topic=null covered a whole subject under
// the old per-subject pricing; it still covers every topic of that
// subject so an old purchase is never narrowed by this change.
export function entitlementCoversTopic(
  entitlement: { subject: string; topic: string | null },
  subject: string,
  topic: string,
): boolean {
  return (
    entitlement.subject === subject &&
    (entitlement.topic === null || entitlement.topic === topic)
  );
}

// How many topics of an order a cumulative refund should have revoked.
// Full refund revokes all; a partial refund revokes one topic per
// per-topic share refunded (HK$39 of a single, HK$33 of a three-pack).
// A remainder that is not a whole share revokes nothing extra and is
// left for manual handling.
export function refundRevocationTarget(
  refundedCents: number,
  chargeCents: number,
  amountCents: number,
  topicCount: number,
): number {
  if (topicCount <= 0) return 0;
  if (refundedCents >= chargeCents) return topicCount;
  const perTopicCents = Math.round(amountCents / topicCount);
  if (perTopicCents <= 0) return 0;
  return Math.min(topicCount, Math.floor(refundedCents / perTopicCents));
}
