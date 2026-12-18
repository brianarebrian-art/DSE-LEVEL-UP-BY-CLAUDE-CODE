import "server-only";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// Server-side download watermark. Paid files are never handed out as
// signed URLs any more: the download route fetches the bytes from the
// private bucket, stamps the buyer here, and streams the result, so
// every copy a student receives carries who downloaded it and when.
// The stamp shows a masked account id only, never a full id or email.

export function maskUid(userId: string): string {
  if (userId.length <= 5) return "***";
  return `${userId.slice(0, 3)}***${userId.slice(-2)}`;
}

function stampLabel(userId: string, issuedAt: Date): string {
  const stamp = issuedAt.toISOString().slice(0, 16).replace("T", " ");
  // ASCII only: pdf-lib standard fonts cannot render Chinese, and the
  // same label is used for HTML so both formats read identically.
  return `DSE Level Up paid notes - buyer ${maskUid(userId)} - ${stamp} UTC - personal use, do not share`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function watermarkPdf(
  bytes: Uint8Array,
  label: string,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (const page of pdf.getPages()) {
    const { width, height } = page.getSize();
    page.drawText(label, {
      x: 24,
      // Top margin: the bottom stamp overlapped the notes footer.
      y: height - 20,
      size: 7,
      font,
      color: rgb(0.45, 0.45, 0.45),
      maxWidth: width - 48,
    });
  }
  pdf.setSubject(label);
  return pdf.save();
}

function watermarkHtml(bytes: Uint8Array, label: string): Uint8Array {
  const text = new TextDecoder().decode(bytes);
  const footer =
    `<div style="margin:2em 0;padding:.6em;border-top:1px solid #999;` +
    `font-size:12px;color:#555">${escapeHtml(label)}</div>` +
    `<!-- watermark:${escapeHtml(label)} -->`;
  const bodyClose = text.toLowerCase().lastIndexOf("</body>");
  const stamped =
    bodyClose >= 0
      ? text.slice(0, bodyClose) + footer + text.slice(bodyClose)
      : text + footer;
  return new TextEncoder().encode(stamped);
}

/**
 * Stamp one downloaded file. Throws on an unparseable PDF: the caller
 * must fail the download rather than serve an unstamped paid file.
 */
export async function watermarkDownload(
  bytes: Uint8Array,
  contentType: string,
  userId: string,
  issuedAt: Date = new Date(),
): Promise<Uint8Array> {
  const label = stampLabel(userId, issuedAt);
  if (contentType === "application/pdf") return watermarkPdf(bytes, label);
  if (contentType.startsWith("text/html")) return watermarkHtml(bytes, label);
  throw new Error("unsupported_content_type");
}
