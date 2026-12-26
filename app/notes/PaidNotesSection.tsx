import { getAuthUser } from "../../lib/auth/server";
import {
  isUuid,
  isWhitelistedTopic,
  PAID_NOTES_WHITELIST_SUBJECTS,
  topicKey,
} from "../../lib/notesPack/catalog";
import {
  listActiveEntitlements,
  listSellableTopics,
} from "../../lib/notesPack/entitlements";
import {
  paidNotesEnabled,
  paidNotesSubjects,
  paidNotesVersion,
} from "../../lib/notesPack/flags";
import { notesSubject } from "../../lib/notesPack/subjects";
import { paidNotesAccessAllowed } from "../../lib/notesPack/testerGate";
import NotesPackClient from "../notes-pack/NotesPackClient";

// Paid section merged into /notes. While tester-only is on, the server
// renders nothing at all for the public: no prices, no topic names.
export default async function PaidNotesSection({
  checkoutStatus,
}: {
  checkoutStatus: string | null;
}) {
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) return null;

  // Subjects follow PAID_NOTES_SUBJECTS, narrowed to subjects that
  // actually have whitelisted topics (music and visual arts never show,
  // even if the env list is widened by mistake). Empty env = nothing
  // on sale. Tester-only gate above still applies.
  const launchedSubjects = [...new Set(paidNotesSubjects())].filter(
    (id) =>
      notesSubject(id) !== null &&
      PAID_NOTES_WHITELIST_SUBJECTS.includes(id),
  );
  const topics = (
    await listSellableTopics(launchedSubjects, paidNotesVersion()).catch(
      () => [],
    )
  ).filter((t) => isWhitelistedTopic(t.subject, t.topic));

  let ownedTopics: string[] = [];
  const auth = (await getAuthUser().catch(() => null)) as
    | { id?: unknown; user?: { id?: unknown } }
    | null;
  const user = auth?.user ?? auth;
  if (user && isUuid(user.id)) {
    const entitlements = await listActiveEntitlements(user.id).catch(
      () => [],
    );
    ownedTopics = topics
      .filter((t) =>
        entitlements.some(
          (e) =>
            e.subject === t.subject &&
            (e.topic === null || e.topic === t.topic),
        ),
      )
      .map((t) => topicKey(t.subject, t.topic));
  }

  return (
    <NotesPackClient
      embedded
      launchedSubjects={launchedSubjects}
      topics={topics}
      ownedTopics={ownedTopics}
      checkoutStatus={checkoutStatus}
    />
  );
}
