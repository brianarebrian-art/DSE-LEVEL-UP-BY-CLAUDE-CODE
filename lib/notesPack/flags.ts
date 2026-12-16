import "server-only";

// Paid notes feature flags. Server-only env, never NEXT_PUBLIC_: the
// on/off state must not be visible in client bundles or page HTML.
// Default is closed: unset, empty, or misspelled values all mean off.
// Only the exact string "true" opens a flag.

function flagOn(name: string): boolean {
  return process.env[name] === "true";
}

// Sales page and notes APIs exist only when this is on; otherwise 404.
export function paidNotesEnabled(): boolean {
  return flagOn("PAID_NOTES_ENABLED");
}

// Search indexing stays off until launch day, even while enabled for
// internal testing.
export function paidNotesIndexable(): boolean {
  return flagOn("PAID_NOTES_INDEXABLE");
}

// Pre-launch live-payment test: when on, only verified tester emails
// in PAID_NOTES_TESTER_EMAILS can see or use paid notes (see
// testerGate.ts). Turn this off only for public launch.
export function paidNotesTesterOnly(): boolean {
  return flagOn("PAID_NOTES_TESTER_ONLY");
}

// Live charging is a separate gate from the print-paper live switch:
// turning print papers live must never silently start notes charging.
export function paidNotesCheckoutLive(): boolean {
  return flagOn("PAID_NOTES_CHECKOUT_LIVE");
}

// Launched subjects, comma-separated slugs, e.g. "biology,chemistry".
// Empty (the default) means no subject can be bought.
export function paidNotesSubjects(): string[] {
  const raw = process.env.PAID_NOTES_SUBJECTS ?? "";
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(s));
}

// Private bucket name; content lives only there, never in the repo.
export function paidNotesBucket(): string {
  const raw = (process.env.PAID_NOTES_BUCKET ?? "").trim();
  return raw.length > 0 ? raw : "paid-notes";
}


// Notes version sold and recorded on entitlements. Must match the
// version registered in notes_files by the upload script.
export function paidNotesVersion(): string {
  const raw = (process.env.PAID_NOTES_VERSION ?? "").trim();
  return /^[A-Za-z0-9._-]{1,64}$/.test(raw) ? raw : "2026-12-14";
}
