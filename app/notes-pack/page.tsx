import { redirect } from "next/navigation";

// Merged into /notes (2026-12-18): the paid maths section lives on the
// free notes page. Old links keep working; query (checkout/pack/topics)
// is preserved so a cancelled checkout or login return still lands right.
export default async function NotesPackPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["checkout", "pack", "topics"]) {
    const value = params[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  const suffix = query.toString();
  redirect(`/notes${suffix ? `?${suffix}` : ""}#paid-notes`);
}
