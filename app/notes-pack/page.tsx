import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getAuthUser } from "../../lib/auth/server";
import { isUuid } from "../../lib/notesPack/catalog";
import { listActiveEntitlements } from "../../lib/notesPack/entitlements";
import { getServerLocale } from "../../lib/serverLocale";
import {
  paidNotesEnabled,
  paidNotesIndexable,
  paidNotesSubjects,
} from "../../lib/notesPack/flags";
import { notesSubject } from "../../lib/notesPack/subjects";
import { paidNotesAccessAllowed } from "../../lib/notesPack/testerGate";
import NotesPackClient from "./NotesPackClient";

export const dynamic = "force-dynamic";

// Noindex until launch day (PAID_NOTES_INDEXABLE), even while the page is
// enabled for internal testing. The route is also kept out of the sitemap
// and site navigation until then; nothing here adds it to either.
export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  // Flag off: generic metadata only, never the feature name (the proxy
  // gate 404s first; this is defence in depth if it is ever unwired).
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) {
    return {
      robots: { index: false, follow: false },
    };
  }
  const indexable = paidNotesEnabled() && paidNotesIndexable();
  return {
    title: en
      ? "Notes Print Pack | DSE Level Up"
      : "筆記整理列印包 | DSE Level Up",
    description: en
      ? "Online notes stay free. The paid pack organises them into printable files by topic: HK$39 for 1 subject, HK$99 for 3 subjects."
      : "線上筆記繼續免費。付費列印包將筆記按課題整理成可列印檔案：單科 HK$39、三科 HK$99。",
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function NotesPackPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  // Flag off: 404, not 403. The feature does not admit it exists.
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) notFound();

  const { checkout } = await searchParams;
  // Only known subjects can be shown or sold, even if the env whitelist
  // contains a typo: unknown slugs are dropped, never rendered.
  const launchedSubjects = paidNotesSubjects().filter(
    (id) => notesSubject(id) !== null,
  );

  // Subjects this account already owns cannot be chosen or bought again.
  // The checkout API re-checks (409) in case this page is stale.
  let ownedSubjects: string[] = [];
  const auth = (await getAuthUser().catch(() => null)) as
    | { id?: unknown; user?: { id?: unknown } }
    | null;
  const user = auth?.user ?? auth;
  if (user && isUuid(user.id)) {
    const entitlements = await listActiveEntitlements(user.id).catch(
      () => [],
    );
    ownedSubjects = entitlements.map((e) => e.subject);
  }

  return (
    <NotesPackClient
      launchedSubjects={launchedSubjects}
      ownedSubjects={ownedSubjects}
      checkoutStatus={checkout ?? null}
    />
  );
}
