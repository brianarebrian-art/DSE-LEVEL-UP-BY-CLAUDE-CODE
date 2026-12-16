import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getServerLocale } from "../../../lib/serverLocale";
import { paidNotesEnabled } from "../../../lib/notesPack/flags";
import { paidNotesAccessAllowed } from "../../../lib/notesPack/testerGate";
import MyNotesClient from "./MyNotesClient";

export const dynamic = "force-dynamic";

// A buyer's library is never indexable, launch day or not.
export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === "en";
  // Flag off: generic metadata only, never the feature name (the proxy
  // gate 404s first; this is defence in depth if it is ever unwired).
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) {
    return {
      robots: { index: false, follow: false },
    };
  }
  return {
    title: en ? "My notes | DSE Level Up" : "我嘅筆記 | DSE Level Up",
    robots: { index: false, follow: false },
  };
}

export default async function MyNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  // Flag off: 404, same as the sales page and the notes APIs.
  if (!paidNotesEnabled() || !(await paidNotesAccessAllowed())) notFound();

  const { checkout } = await searchParams;
  return <MyNotesClient checkoutStatus={checkout ?? null} />;
}
