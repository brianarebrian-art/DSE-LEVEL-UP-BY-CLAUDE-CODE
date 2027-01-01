import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { BODY_LIMIT, readJsonLimited } from "../../../../lib/api/readJson";
import { getAuthUser } from "../../../../lib/auth/server";
import { SITE_ORIGIN } from "../../../../lib/site";
import {
  encodeSelections,
  expandGrantSelections,
  isUuid,
  validateSelection,
} from "../../../../lib/notesPack/catalog";
import {
  getActiveEntitlement,
  getNotesStripe,
  selectionsHaveFiles,
} from "../../../../lib/notesPack/entitlements";
import {
  paidNotesCheckoutLive,
  paidNotesEnabled,
  paidNotesSubjects,
  paidNotesVersion,
} from "../../../../lib/notesPack/flags";
import { paidNotesAccessAllowed } from "../../../../lib/notesPack/testerGate";
import { guardianConsentMetadata } from "../../../../lib/guardianConsent";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "cache-control": "no-store" } as const;

function json(body: Record<string, unknown>, status: number): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

// Same-origin guard, mirroring the print-paper checkout: a cross-site
// POST must never create a payment session in a logged-in student's name.
function assertSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients send no Origin
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  // Flag off: pretend the feature does not exist.
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) {
    return new NextResponse(null, { status: 404, headers: NO_STORE });
  }
  if (!assertSameOrigin(request)) {
    return json({ error: "cross_origin" }, 403);
  }

  const auth = (await getAuthUser()) as
    | { id?: unknown; email?: unknown; user?: { id?: unknown; email?: unknown } }
    | null;
  const user = auth?.user ?? auth;
  if (!user || !isUuid(user.id)) {
    return json({ error: "login_required" }, 401);
  }
  const userId = user.id;
  const email = typeof user.email === "string" ? user.email : undefined;

  const read = await readJsonLimited(request, BODY_LIMIT.small);
  if (!read.ok) return json({ error: "invalid_request" }, read.status);
  const body: unknown = read.value;

  // 未滿 18 歲家長付款確認（同列印卷 checkout 一致）：冇勾選聲明
  // 唔可以建立付款 session。同意紀錄只存版本＋時間入 metadata。
  if (
    !body ||
    typeof body !== "object" ||
    (body as Record<string, unknown>).guardianConsent !== true
  ) {
    return json({ error: "guardian_consent_required" }, 400);
  }

  // Server-side pricing only: any amount in the body is ignored.
  const validated = validateSelection(body, paidNotesSubjects());
  if (!validated.ok) return json({ error: validated.error }, 400);
  const { product, selections } = validated;
  const version = paidNotesVersion();

  try {
    // Never sell a topic with no uploaded files in any included
    // edition, and never silently charge twice for a topic the
    // student already owns.
    if (!(await selectionsHaveFiles(expandGrantSelections(selections), version))) {
      return json({ error: "topic_unavailable" }, 400);
    }
    // Entitlement is per topic: owning a topic in any edition (or a
    // legacy whole-subject row) blocks buying it again, in a single
    // or inside a three-pack. Other topics of the subject stay buyable.
    for (const selection of selections) {
      const owned = await getActiveEntitlement(
        userId,
        selection.subject,
        selection.topic,
      );
      if (owned) return json({ error: "already_owned" }, 409);
    }
  } catch {
    return json({ error: "checkout_unavailable" }, 503);
  }

  const config = getNotesStripe();
  if (!config.ok) return json({ error: config.error }, 503);
  // Live charging needs its own gate, separate from print papers.
  if (config.mode === "live" && !paidNotesCheckoutLive()) {
    return json({ error: "checkout_not_live" }, 503);
  }
  if (config.mode === "test" && paidNotesCheckoutLive()) {
    return json({ error: "stripe_mode_mismatch" }, 503);
  }

  // Prefer the pre-built catalogue price when its env var is set, after
  // verifying it against server constants; otherwise fall back to inline
  // price_data (the print-paper convention). A wrong or archived price
  // fails closed with 503 instead of charging the wrong amount.
  let lineItem: Stripe.Checkout.SessionCreateParams.LineItem;
  const priceId = (process.env[product.priceEnv] ?? "").trim();
  if (priceId) {
    try {
      const price = await config.stripe.prices.retrieve(priceId, {
        expand: ["product"],
      });
      const priceProduct = price.product;
      const productActive =
        typeof priceProduct === "object" &&
        priceProduct !== null &&
        !("deleted" in priceProduct && priceProduct.deleted) &&
        (priceProduct as Stripe.Product).active;
      if (
        !price.active ||
        !productActive ||
        price.currency !== product.currency ||
        price.unit_amount !== product.amountCents ||
        price.type !== "one_time"
      ) {
        return json({ error: "price_not_available" }, 503);
      }
    } catch {
      return json({ error: "price_not_available" }, 503);
    }
    lineItem = { price: priceId, quantity: 1 };
  } else {
    lineItem = {
      quantity: 1,
      price_data: {
        currency: product.currency,
        unit_amount: product.amountCents,
        product_data: {
          name: `${product.nameZh} / ${product.nameEn}`,
          description:
            "線上筆記繼續免費；收費為整理列印包，唔係獨家內容，無教師逐頁審定，唔會保證成績，非考評局教材。Online notes stay free; this pays for the organised print pack, not exclusive content. Not teacher-reviewed page by page, no grade guarantee, not HKEAA material.",
        },
      },
    };
  }

  const metadata: Record<string, string> = {
    ...guardianConsentMetadata(),
    kind: "notes_pack",
    pack: product.code,
    user_id: userId,
    selections: encodeSelections(selections),
    version,
  };
  const origin = SITE_ORIGIN || new URL(request.url).origin;
  const locale =
    (body as Record<string, unknown>).locale === "en" ? "en" : "zh-HK";

  try {
    const params = {
      mode: "payment",
      // The account defaults to Managed Payments, which conflicts with an
      // explicit payment-method list (print-paper runtime evidence).
      managed_payments: { enabled: false },
      allowed_payment_method_types: ["card"],
      line_items: [lineItem],
      // Catalogue products carry no description, so keep the honesty
      // copy visible on the checkout page either way.
      custom_text: {
        submit: {
          message:
            "線上筆記繼續免費；收費為整理列印包，唔係獨家內容，無教師逐頁審定，唔會保證成績，非考評局教材。Online notes stay free; this pays for the organised print pack, not exclusive content. Not teacher-reviewed page by page, no grade guarantee, not HKEAA material.",
        },
      },
      client_reference_id: userId,
      ...(email ? { customer_email: email } : {}),
      metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/notes-pack/my?checkout=success`,
      cancel_url: `${origin}/notes?checkout=cancelled#paid-notes`,
      locale,
    } as Stripe.Checkout.SessionCreateParams;
    const session = await config.stripe.checkout.sessions.create(params);
    if (!session.url) return json({ error: "checkout_unavailable" }, 503);
    // The success redirect grants nothing; only the webhook entitles.
    return json({ url: session.url }, 200);
  } catch {
    return json({ error: "checkout_unavailable" }, 503);
  }
}
