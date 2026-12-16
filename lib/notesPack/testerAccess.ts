// Pure tester-allowlist logic for a pre-launch paid-notes test.
// The server gate supplies the authenticated, verified email; client
// input never reaches this function.

export function parsePaidNotesTesterEmails(
  raw: string | undefined | null,
): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[\s,;]+/)) {
    const email = part.trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    // Keep malformed entries out of the allowlist instead of treating
    // them as wildcard-like strings.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) continue;
    seen.add(email);
    out.push(email);
  }
  return out;
}

export function isPaidNotesTesterEmail(
  email: string | null | undefined,
  rawAllowlist: string | undefined | null,
): boolean {
  if (!email) return false;
  return parsePaidNotesTesterEmails(rawAllowlist).includes(
    email.trim().toLowerCase(),
  );
}
