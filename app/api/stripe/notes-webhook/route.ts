import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { readRawBodyLimited } from "../../../../lib/api/readJson";
import { validateNotesCheckout } from "../../../../lib/notesPack/catalog";
import {
  getNotesStripe,
  grantFromCheckout,
  revokeByPaymentIntent,
} from "../../../../lib/notesPack/entitlements";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "cache-control": "no-store" } as const;
const MAX_BODY_BYTES = 512 * 1024;

function ack(body: Record<string, unknown>, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function safeLog(event: string, detail: Record<string, unknown>): void {
  // IDs and error codes only: never payloads, emails, or secrets.
  console.error(`[notes-webhook] ${event}`, detail);
}

// This endpoint is deliberately NOT gated by PAID_NOTES_ENABLED: if sales
// are paused after someone paid, their grant and any refund revoke must
// still be processed. It stays hidden behind the webhook signing secret
// and the metadata.kind check instead.
export async function POST(request: Request): Promise<NextResponse> {
  const config = getNotesStripe();
  if (!config.ok) return ack({ error: config.error }, 503);
  const webhookSecret = (process.env.STRIPE_NOTES_WEBHOOK_SECRET ?? "").trim();
  if (!webhookSecret) return ack({ error: "webhook_not_configured" }, 503);

  const signature = request.headers.get("stripe-signature");
  if (!signature) return ack({ error: "missing_signature" }, 400);

  const raw = await readRawBodyLimited(request, MAX_BODY_BYTES);
  if (!raw.ok) return ack({ error: "payload_too_large" }, raw.status);
  const rawBody = Buffer.from(raw.value);

  let event: Stripe.Event;
  try {
    event = config.stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret,
    );
  } catch {
    return ack({ error: "invalid_signature" }, 400);
  }

  // A test event must never grant against live config, or vice versa.
  if (event.livemode !== (config.mode === "live")) {
    safeLog("livemode_mismatch", { eventId: event.id, type: event.type });
    return ack({ error: "livemode_mismatch" }, 400);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        return await handleCheckoutCompleted(event);
      case "charge.refunded":
        return await handleChargeRefunded(config.stripe, event);
      default:
        return ack({ received: true, ignored: event.type });
    }
  } catch (error) {
    // Transient failure: 500 makes Stripe redeliver; grants and revokes
    // are idempotent, so redelivery is safe.
    safeLog("handler_failed", {
      eventId: event.id,
      type: event.type,
      error: error instanceof Error ? error.message : "unknown",
    });
    return ack({ error: "handler_failed" }, 500);
  }
}

async function handleCheckoutCompleted(
  event: Stripe.Event,
): Promise<NextResponse> {
  const session = event.data.object as Stripe.Checkout.Session;
  if (session.metadata?.kind !== "notes_pack") {
    // Another product's session (e.g. print papers): acknowledge and
    // ignore so the two webhooks can never cross-grant.
    return ack({ received: true, ignored: "wrong_kind" });
  }
  const validation = validateNotesCheckout(session);
  if (!validation.ok) {
    // Amount/metadata mismatch on a paid session: do not grant, but ack
    // to avoid a redelivery storm, and leave an alertable log line.
    safeLog("checkout_validation_failed", {
      eventId: event.id,
      sessionId: session.id,
      error: validation.error,
    });
    return ack({ received: true, ignored: validation.error });
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null);
  const result = await grantFromCheckout({
    stripeEventId: event.id,
    stripeSessionId: session.id,
    stripePaymentIntentId: paymentIntentId,
    validation,
  });
  if (result.status === "conflict") {
    safeLog("grant_conflict", { eventId: event.id, sessionId: session.id });
    return ack({ received: true, ignored: "grant_conflict" });
  }
  return ack({ received: true, status: result.status });
}

async function handleChargeRefunded(
  stripe: Stripe,
  event: Stripe.Event,
): Promise<NextResponse> {
  const charge = event.data.object as Stripe.Charge;
  const paymentIntentId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : (charge.payment_intent?.id ?? null);
  if (!paymentIntentId) return ack({ received: true, ignored: "no_payment_intent" });

  // Refunds revoke per subject (see revokeByPaymentIntent): a partial
  // refund of a three-pack revokes the refunded subjects only, the rest
  // of the pack stays downloadable.
  const result = await revokeByPaymentIntent(
    paymentIntentId,
    charge.amount_refunded,
    charge.amount,
  );
  if (result.status !== "order_not_found" && result.revokedSubjects.length > 0) {
    safeLog("subjects_revoked", {
      eventId: event.id,
      chargeId: charge.id,
      subjects: result.revokedSubjects.join(","),
    });
  }
  if (result.status !== "order_not_found") {
    return ack({ received: true, status: result.status });
  }

  // No order yet. Either this refund belongs to another product (ignore)
  // or it arrived before the checkout grant (out of order: answer 500 so
  // Stripe redelivers after the grant lands). The PaymentIntent metadata
  // written at checkout tells the two apart.
  let kind: string | undefined;
  try {
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    kind = intent.metadata?.kind;
  } catch {
    return ack({ error: "payment_intent_lookup_failed" }, 500);
  }
  if (kind !== "notes_pack") {
    return ack({ received: true, ignored: "wrong_kind" });
  }
  safeLog("refund_before_grant", { eventId: event.id, chargeId: charge.id });
  return ack({ error: "order_not_found_retry" }, 500);
}
