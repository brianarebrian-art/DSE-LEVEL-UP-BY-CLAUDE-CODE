import { NextResponse } from "next/server";

import { getAuthUser } from "../../../../lib/auth/server";
import { isUuid } from "../../../../lib/notesPack/catalog";
import {
  downloadFileBytes,
  findFileByNoteId,
  getActiveEntitlement,
  incrementDownloadCount,
  listActiveEntitlements,
  listEntitledFiles,
} from "../../../../lib/notesPack/entitlements";
import { paidNotesEnabled } from "../../../../lib/notesPack/flags";
import { paidNotesAccessAllowed } from "../../../../lib/notesPack/testerGate";
import { notesSubject } from "../../../../lib/notesPack/subjects";
import { watermarkDownload } from "../../../../lib/notesPack/watermark";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "cache-control": "no-store" } as const;

function json(body: Record<string, unknown>, status: number): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

// GET /api/notes/download
//   no params            -> list files the student is entitled to
//   ?note_id=<id>        -> the file itself, watermarked for this buyer
// Paid bytes are streamed by this route after a server-side watermark;
// no signed URL is minted, so there is no unstamped copy to forward.
// object_key is never returned in either mode.
export async function GET(request: Request): Promise<NextResponse> {
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) {
    return new NextResponse(null, { status: 404, headers: NO_STORE });
  }

  const auth = (await getAuthUser()) as
    | { id?: unknown; user?: { id?: unknown } }
    | null;
  const user = auth?.user ?? auth;
  if (!user || !isUuid(user.id)) {
    return json({ error: "login_required" }, 401);
  }
  const userId = user.id;

  const noteId = new URL(request.url).searchParams.get("note_id");

  try {
    if (!noteId) {
      const entitlements = await listActiveEntitlements(userId);
      const files = await listEntitledFiles(entitlements);
      // Entitlement summary for the "my notes" page: one row per topic,
      // with the editions it includes and the re-download expiry.
      // No order ids, no object keys.
      return json(
        {
          files,
          entitlements: entitlements.map((e) => ({
            subject: e.subject,
            topic: e.topic,
            languages: notesSubject(e.subject)?.languages ?? [e.language],
            version: e.version,
            expires_at: e.expires_at,
          })),
        },
        200,
      );
    }

    if (!/^[A-Za-z0-9._-]{1,200}$/.test(noteId)) {
      return json({ error: "invalid_note_id" }, 400);
    }
    const file = await findFileByNoteId(noteId);
    if (!file) return json({ error: "not_found" }, 404);

    // Entitlement is per topic and checked against the file's own
    // subject+topic, so owning one topic never unlocks another, and a
    // refund (revoked_at) or expiry blocks the next download at once.
    // The file's edition must be one the topic pack includes.
    const entitlement = await getActiveEntitlement(
      userId,
      file.subject,
      file.topic,
    );
    const editions = notesSubject(file.subject)?.languages ?? [];
    if (
      !entitlement ||
      entitlement.version !== file.version ||
      !editions.includes(file.language as "zh" | "en")
    ) {
      return json({ error: "not_entitled" }, 403);
    }

    const bytes = await downloadFileBytes(file.object_key);
    if (!bytes) return json({ error: "download_unavailable" }, 503);

    // Watermark before a single byte leaves the server. If stamping
    // fails, the download fails: never serve an unstamped paid file.
    let stamped: Uint8Array;
    try {
      stamped = await watermarkDownload(bytes, file.content_type, userId);
    } catch {
      return json({ error: "download_unavailable" }, 503);
    }

    await incrementDownloadCount(entitlement).catch(() => undefined);
    const extension = file.content_type === "application/pdf" ? "pdf" : "html";
    return new NextResponse(Buffer.from(stamped), {
      status: 200,
      headers: {
        ...NO_STORE,
        "content-type": file.content_type,
        "content-length": String(stamped.byteLength),
        "content-disposition": `attachment; filename="${file.note_id}.${extension}"`,
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return json({ error: "download_unavailable" }, 503);
  }
}
