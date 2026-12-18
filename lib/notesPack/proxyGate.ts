// Paid-notes gate for proxy.ts. The page-level notFound() is not enough
// on this site: the root loading boundary streams a 200 shell (with the
// page title) before the page can 404, which would admit the hidden
// feature exists. The proxy runs before streaming, so it returns a real
// 404 while PAID_NOTES_ENABLED is off.
//
// Wire into proxy() in proxy.ts (not rateLimit()), right after
// `const { pathname } = request.nextUrl`:
//
//   import { paidNotesProxyBlock } from '@/lib/notesPack/proxyGate'
//   const notesBlocked = paidNotesProxyBlock(pathname)
//   if (notesBlocked) return notesBlocked
//
// No server-only import here: proxy runs outside the server-component
// graph. The env read is the same exact-"true" rule as flags.ts.

import { NextResponse } from "next/server";

const GATED_PREFIXES = ["/notes-pack/", "/api/notes"] as const;

export function paidNotesProxyBlock(
  pathname: string,
  requestUrl?: string,
): NextResponse | null {
  // Merged into /notes: redirect before streaming so old links land
  // straight on the paid section anchor, query preserved.
  if (pathname === "/notes-pack" && requestUrl) {
    const url = new URL(requestUrl);
    const target = new URL("/notes", url.origin);
    for (const key of ["checkout", "pack", "topics"]) {
      const value = url.searchParams.get(key);
      if (value) target.searchParams.set(key, value);
    }
    target.hash = "paid-notes";
    return NextResponse.redirect(target, 307);
  }
  if (process.env.PAID_NOTES_ENABLED === "true") return null;
  const gated = GATED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!gated) return null;
  return new NextResponse(null, {
    status: 404,
    headers: { "cache-control": "no-store" },
  });
}
