import "server-only";

import Stripe from "stripe";

import { getServiceSupabase } from "../../utils/supabase/server";
import {
  entitlementCoversTopic,
  refundRevocationTarget,
  topicKey,
  type CheckoutValidation,
  type NotesSelection,
} from "./catalog";
import { paidNotesBucket } from "./flags";
import { notesSubject } from "./subjects";

// Server-only data layer for paid notes. All reads/writes go through the
// service-role client (utils/supabase/server), which bypasses RLS; the
// tables themselves grant students read-only access to their own rows and
// no access at all to notes_files, so object keys never reach a browser.
//
// The notes tables are not in the generated Supabase types yet, so the
// client is cast once here instead of sprinkling casts through callers.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ServiceClient = any;

function service(): ServiceClient {
  return getServiceSupabase() as ServiceClient;
}

// ---------------------------------------------------------------- Stripe

export type NotesStripeConfig =
  | { ok: true; stripe: Stripe; mode: "test" | "live" }
  | { ok: false; error: string };

// Same mode guard as the print-paper flow (lib/mockExam/stripe.ts):
// STRIPE_MODE defaults to test and the key prefix must match the mode, so
// a mis-pasted key cannot charge real money by accident.
export function getNotesStripe(): NotesStripeConfig {
  const mode = process.env.STRIPE_MODE ?? "test";
  if (mode !== "test" && mode !== "live") {
    return { ok: false, error: "stripe_mode_invalid" };
  }
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (!key) return { ok: false, error: "stripe_not_configured" };
  const prefix = mode === "live" ? "sk_live_" : "sk_test_";
  if (!key.startsWith(prefix)) {
    return { ok: false, error: "stripe_key_mode_mismatch" };
  }
  return { ok: true, stripe: new Stripe(key), mode };
}

// ---------------------------------------------------------- Entitlements

export interface NotesEntitlement {
  id: string;
  subject: string;
  /** Topic slug; null only on legacy whole-subject rows. */
  topic: string | null;
  language: string;
  version: string;
  expires_at: string;
  download_count: number;
}

// Entitlement is counted per topic: one row covers every edition of
// that topic (both languages for bilingual subjects, the answering
// language for single-language subjects). The language column records
// "both" or the single edition for display; access checks use
// subject+topic. A legacy topic=null row covers the whole subject.
export async function getActiveEntitlement(
  userId: string,
  subject: string,
  topic: string,
): Promise<NotesEntitlement | null> {
  const { data, error } = await service()
    .from("notes_entitlements")
    .select("id, subject, topic, language, version, expires_at, download_count")
    .eq("user_id", userId)
    .eq("subject", subject)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("expires_at", { ascending: false });
  if (error) throw new Error("entitlement_lookup_failed");
  const rows = (data ?? []) as NotesEntitlement[];
  return rows.find((row) => entitlementCoversTopic(row, subject, topic)) ?? null;
}

export async function listActiveEntitlements(
  userId: string,
): Promise<NotesEntitlement[]> {
  const { data, error } = await service()
    .from("notes_entitlements")
    .select("id, subject, topic, language, version, expires_at, download_count")
    .eq("user_id", userId)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("subject", { ascending: true })
    .order("topic", { ascending: true });
  if (error) throw new Error("entitlement_lookup_failed");
  return (data ?? []) as NotesEntitlement[];
}

// A topic/language is sellable only when at least one non-preview file
// of the current version is registered. This stops checkout selling a
// language edition that was never uploaded (single-language subjects).
export async function selectionsHaveFiles(
  selections: readonly NotesSelection[],
  version: string,
): Promise<boolean> {
  for (const selection of selections) {
    const { count, error } = await service()
      .from("notes_files")
      .select("id", { count: "exact", head: true })
      .eq("subject", selection.subject)
      .eq("topic", selection.topic)
      .eq("language", selection.language)
      .eq("version", version)
      .eq("is_preview", false);
    if (error) throw new Error("notes_files_lookup_failed");
    if (!count || count < 1) return false;
  }
  return true;
}

export interface NotesFileMeta {
  note_id: string;
  subject: string;
  topic: string;
  language: string;
  version: string;
}

export interface SellableTopic {
  subject: string;
  topic: string;
  languages: string[];
  /** Present only when notes_files.page_count is registered. */
  pageCount: number | null;
}

// Topics actually on sale for the launched subjects: a topic is listed
// only when every edition its subject includes has a registered file,
// so the sales page never offers a topic checkout would refuse.
// page_count is optional in the schema; before that migration lands the
// first query errors and we retry without it (page count just hidden).
export async function listSellableTopics(
  subjects: readonly string[],
  version: string,
): Promise<SellableTopic[]> {
  if (subjects.length === 0) return [];
  const query = (columns: string) =>
    service()
      .from("notes_files")
      .select(columns)
      .in("subject", [...subjects])
      .eq("version", version)
      .eq("is_preview", false)
      .order("subject", { ascending: true })
      .order("topic", { ascending: true });
  let { data, error } = await query("subject, topic, language, page_count");
  if (error) {
    ({ data, error } = await query("subject, topic, language"));
  }
  if (error) throw new Error("notes_files_lookup_failed");
  const byTopic = new Map<string, SellableTopic>();
  for (const row of (data ?? []) as {
    subject: string;
    topic: string;
    language: string;
    page_count?: number | null;
  }[]) {
    const key = topicKey(row.subject, row.topic);
    const entry = byTopic.get(key) ?? {
      subject: row.subject,
      topic: row.topic,
      languages: [],
      pageCount: null,
    };
    if (!entry.languages.includes(row.language)) {
      entry.languages.push(row.language);
    }
    if (typeof row.page_count === "number" && row.page_count > 0) {
      entry.pageCount = Math.max(entry.pageCount ?? 0, row.page_count);
    }
    byTopic.set(key, entry);
  }
  return [...byTopic.values()].filter((entry) => {
    const required = notesSubject(entry.subject)?.languages ?? [];
    return required.every((language) => entry.languages.includes(language));
  });
}

// File metadata a buyer may see. object_key is deliberately excluded.
export async function listEntitledFiles(
  entitlements: readonly NotesEntitlement[],
): Promise<NotesFileMeta[]> {
  const files: NotesFileMeta[] = [];
  for (const entitlement of entitlements) {
    const languages = notesSubject(entitlement.subject)?.languages ?? [
      entitlement.language,
    ];
    let query = service()
      .from("notes_files")
      .select("note_id, subject, topic, language, version")
      .eq("subject", entitlement.subject)
      .in("language", [...languages])
      .eq("version", entitlement.version)
      .eq("is_preview", false);
    // Per-topic entitlement lists only that topic's files; a legacy
    // topic=null row still lists the whole subject.
    if (entitlement.topic !== null) {
      query = query.eq("topic", entitlement.topic);
    }
    const { data, error } = await query.order("note_id", {
      ascending: true,
    });
    if (error) throw new Error("notes_files_lookup_failed");
    files.push(...((data ?? []) as NotesFileMeta[]));
  }
  return files;
}

export interface NotesFileRow extends NotesFileMeta {
  object_key: string;
  content_type: string;
}

// Server-only: the returned object_key must never be serialised into a
// response. Callers fetch the bytes server-side and stream a watermarked copy.
export async function findFileByNoteId(
  noteId: string,
): Promise<NotesFileRow | null> {
  const { data, error } = await service()
    .from("notes_files")
    .select("note_id, subject, topic, language, version, object_key, content_type")
    .eq("note_id", noteId)
    .eq("is_preview", false)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("notes_files_lookup_failed");
  return (data as NotesFileRow | null) ?? null;
}

// Fetch the paid bytes server-side so the download route can watermark
// them before streaming. No signed URL is ever minted for paid notes:
// a signed URL would hand out an unstamped copy anyone could forward.
export async function downloadFileBytes(
  objectKey: string,
): Promise<Uint8Array | null> {
  const { data, error } = await service()
    .storage.from(paidNotesBucket())
    .download(objectKey);
  if (error || !data) return null;
  return new Uint8Array(await data.arrayBuffer());
}

export async function incrementDownloadCount(
  entitlement: NotesEntitlement,
): Promise<void> {
  // Atomic increment in the DB (migration 20261222151000): the old
  // read-modify-write lost increments under concurrency and ignored
  // errors. Still best-effort for abuse monitoring and must not block
  // a paid download, but failures are logged instead of silent.
  const { data, error } = await service().rpc(
    "increment_notes_download_count",
    { p_entitlement_id: entitlement.id },
  );
  if (error) {
    console.error(
      "[notes] download_count increment failed:",
      error.code ?? "unknown",
      error.message ?? "",
    );
    return;
  }
  if (data === null || data === undefined) {
    console.error(
      "[notes] download_count increment matched no entitlement row",
    );
  }
}

// ------------------------------------------------------------ Grant/revoke

export interface GrantInput {
  stripeEventId: string;
  stripeSessionId: string;
  stripePaymentIntentId: string | null;
  validation: Extract<CheckoutValidation, { ok: true }>;
}

export type GrantResult =
  | { status: "granted" | "duplicate"; orderId: string }
  | { status: "conflict" };

// Idempotent grant: stripe_event_id is unique, and stripe_session_id has
// a partial unique index, so webhook redelivery (same event, or a second
// event for the same session) converges on one order and one set of
// entitlements instead of granting twice.
export async function grantFromCheckout(input: GrantInput): Promise<GrantResult> {
  const { validation } = input;
  const db = service();
  const { data: inserted, error: insertError } = await db
    .from("notes_orders")
    .insert({
      user_id: validation.userId,
      stripe_event_id: input.stripeEventId,
      stripe_session_id: input.stripeSessionId,
      stripe_payment_intent_id: input.stripePaymentIntentId,
      pack: validation.product.code,
      amount_cents: validation.product.amountCents,
      currency: validation.product.currency,
      status: "paid",
    })
    .select("id, user_id")
    .single();

  let order = inserted as { id: string; user_id: string } | null;
  let duplicate = false;
  if (insertError) {
    if (insertError.code !== "23505") throw new Error("order_insert_failed");
    duplicate = true;
    const { data: existing, error: lookupError } = await db
      .from("notes_orders")
      .select("id, user_id")
      .or(
        `stripe_event_id.eq.${input.stripeEventId},stripe_session_id.eq.${input.stripeSessionId}`,
      )
      .limit(1)
      .maybeSingle();
    if (lookupError || !existing) throw new Error("order_lookup_failed");
    order = existing as { id: string; user_id: string };
  }
  if (!order) throw new Error("order_insert_failed");
  if (order.user_id !== validation.userId) return { status: "conflict" };

  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1); // 12-month re-download
  const rows = validation.selections.map((selection) => ({
    user_id: validation.userId,
    order_id: order.id,
    subject: selection.subject,
    topic: selection.topic,
    // One entitlement per topic; "both" marks a bilingual subject whose
    // Chinese and English editions are both included.
    language:
      (notesSubject(selection.subject)?.languages.length ?? 1) > 1
        ? "both"
        : selection.language,
    version: validation.version,
    expires_at: expiresAt.toISOString(),
  }));
  const { error: entitlementError } = await db
    .from("notes_entitlements")
    .upsert(rows, {
      onConflict: "order_id,subject,topic",
      ignoreDuplicates: true,
    });
  if (entitlementError) throw new Error("entitlement_insert_failed");
  return { status: duplicate ? "duplicate" : "granted", orderId: order.id };
}

export type RevokeResult =
  | {
      status: "revoked" | "partially_revoked" | "already_refunded";
      revokedTopics: string[];
    }
  | { status: "order_not_found" };

// Refunds revoke per topic. A full refund revokes every topic in the
// order. A partial refund revokes one topic per per-topic share
// refunded (HK$39 of a single, HK$33 of a three-pack), counted
// cumulatively because charge.amount_refunded is cumulative: redelivery
// or a second partial refund converges instead of double-revoking.
// Topics are revoked in subject/topic order so the outcome is
// deterministic; a refund amount that is not a whole number of shares
// revokes the whole shares only and leaves the remainder for manual
// handling (logged by the webhook).
// order_not_found is how the webhook detects an out-of-order refund
// (refund arrived before the checkout grant) and answers 500 so Stripe
// redelivers after the grant lands.
export async function revokeByPaymentIntent(
  stripePaymentIntentId: string,
  refundedCents: number,
  chargeCents: number,
): Promise<RevokeResult> {
  const db = service();
  const { data: order, error } = await db
    .from("notes_orders")
    .select("id, status, pack, amount_cents")
    .eq("stripe_payment_intent_id", stripePaymentIntentId)
    .maybeSingle();
  if (error) throw new Error("order_lookup_failed");
  if (!order) return { status: "order_not_found" };
  if (order.status === "refunded") {
    return { status: "already_refunded", revokedTopics: [] };
  }

  const { data: rows, error: rowsError } = await db
    .from("notes_entitlements")
    .select("id, subject, topic, revoked_at")
    .eq("order_id", order.id)
    .order("subject", { ascending: true })
    .order("topic", { ascending: true });
  if (rowsError) throw new Error("entitlement_lookup_failed");
  const entitlements = (rows ?? []) as {
    id: string;
    subject: string;
    topic: string | null;
    revoked_at: string | null;
  }[];
  const topicCount = entitlements.length;
  if (topicCount === 0) throw new Error("entitlement_lookup_failed");

  const targetRevoked = refundRevocationTarget(
    refundedCents,
    chargeCents,
    order.amount_cents,
    topicCount,
  );
  const alreadyRevoked = entitlements.filter((e) => e.revoked_at).length;
  const toRevoke = entitlements
    .filter((e) => !e.revoked_at)
    .slice(0, Math.max(0, targetRevoked - alreadyRevoked));

  const now = new Date().toISOString();
  if (toRevoke.length > 0) {
    const { error: revokeError } = await db
      .from("notes_entitlements")
      .update({ revoked_at: now })
      .in(
        "id",
        toRevoke.map((e) => e.id),
      )
      .is("revoked_at", null);
    if (revokeError) throw new Error("entitlement_revoke_failed");
  }

  const totalRevoked = alreadyRevoked + toRevoke.length;
  const nextStatus =
    totalRevoked >= topicCount ? "refunded" : "partially_refunded";
  const { error: orderError } = await db
    .from("notes_orders")
    .update({ status: nextStatus, updated_at: now })
    .eq("id", order.id);
  if (orderError) throw new Error("order_update_failed");

  return {
    status: nextStatus === "refunded" ? "revoked" : "partially_revoked",
    revokedTopics: toRevoke.map((e) =>
      e.topic ? topicKey(e.subject, e.topic) : e.subject,
    ),
  };
}
