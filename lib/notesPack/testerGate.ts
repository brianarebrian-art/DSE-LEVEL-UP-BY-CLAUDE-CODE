import "server-only";

import { getAuthUser } from "../auth/server";
import { emailVerifiedFromAuthUser } from "../auth/founderIdentity";
import { paidNotesTesterOnly } from "./flags";
import { isPaidNotesTesterEmail } from "./testerAccess";

// Pre-launch live-payment test gate. When PAID_NOTES_TESTER_ONLY=true,
// the sales page, library, checkout and download exist only for a
// logged-in account whose verified email is in
// PAID_NOTES_TESTER_EMAILS. Everyone else gets the same 404 as when the
// feature is off, so enabling the flags for one tester does not open
// public sales before launch. An empty allowlist fails closed.
export async function paidNotesAccessAllowed(): Promise<boolean> {
  if (!paidNotesTesterOnly()) return true;
  const user = await getAuthUser().catch(() => null);
  if (!user?.email || !emailVerifiedFromAuthUser(user)) return false;
  return isPaidNotesTesterEmail(
    user.email,
    process.env.PAID_NOTES_TESTER_EMAILS,
  );
}
