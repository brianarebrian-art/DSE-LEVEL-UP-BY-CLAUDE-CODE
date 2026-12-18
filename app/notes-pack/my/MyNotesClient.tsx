"use client";

// "My notes": lists the buyer's entitled topics and their files.
// Downloads are streamed by the server with a buyer watermark applied
// at download time; object keys never reach this page, and the server
// checks entitlement again on every download request.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import GoogleSignInButton from "../../../components/auth/GoogleSignInButton";
import { CardGridSkeleton } from "../../../components/Skeleton";
import { useAuthSession } from "../../../lib/auth/session";
import { useLocale } from "../../../lib/i18n";
import { notesSubjectName } from "../../../lib/notesPack/subjects";
import { notesTopicName } from "../NotesPackClient";

interface EntitlementSummary {
  subject: string;
  topic: string | null;
  languages: string[];
  version: string;
  expires_at: string;
}

interface FileMeta {
  note_id: string;
  subject: string;
  topic: string;
  language: string;
  version: string;
}

type LoadState =
  | { kind: "loading" }
  | { kind: "login" }
  | { kind: "error" }
  | { kind: "ready"; entitlements: EntitlementSummary[]; files: FileMeta[] };

export default function MyNotesClient({
  checkoutStatus,
}: {
  checkoutStatus: string | null;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const { status } = useAuthSession();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const response = await fetch("/api/notes/download", {
        headers: { accept: "application/json" },
      });
      if (response.status === 401) {
        setState({ kind: "login" });
        return;
      }
      if (!response.ok) {
        setState({ kind: "error" });
        return;
      }
      const data = (await response.json()) as {
        entitlements?: EntitlementSummary[];
        files?: FileMeta[];
      };
      setState({
        kind: "ready",
        entitlements: data.entitlements ?? [],
        files: data.files ?? [],
      });
    } catch {
      setState({ kind: "error" });
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") void load();
    else if (status === "unauthenticated") setState({ kind: "login" });
  }, [status, load]);

  async function download(noteId: string) {
    if (downloading) return;
    setDownloading(noteId);
    setDownloadError(null);
    try {
      const response = await fetch(
        `/api/notes/download?note_id=${encodeURIComponent(noteId)}`,
        { headers: { accept: "application/json" } },
      );
      if (response.ok) {
        // Watermarked bytes streamed by the server; save as a file.
        const blob = await response.blob();
        const disposition = response.headers.get("content-disposition") ?? "";
        const filename =
          /filename="([^"]+)"/.exec(disposition)?.[1] ?? `${noteId}.pdf`;
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = filename;
        anchor.click();
        URL.revokeObjectURL(objectUrl);
      } else if (response.status === 403) {
        setDownloadError(
          en
            ? "This file is not on your account any more (refunded or expired). Refresh to see your current notes."
            : "呢個檔案已經唔喺你帳戶（已退款或過期）。重新整理可以睇最新清單。",
        );
        void load();
      } else {
        setDownloadError(
          en
            ? "Download is unavailable right now. Please try again later."
            : "暫時未能下載，請稍後再試。",
        );
      }
    } catch {
      setDownloadError(
        en
          ? "Download is unavailable right now. Please try again later."
          : "暫時未能下載，請稍後再試。",
      );
    }
    setDownloading(null);
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-medium text-ink">
          {en ? "My notes" : "我嘅筆記"}
        </h1>

        {checkoutStatus === "success" ? (
          <p role="status" className="mt-4 rounded-lg border border-gold bg-surface-sunken px-3 py-2 text-sm text-ink">
            {en
              ? "Payment received. If your topics do not appear yet, wait a moment and refresh: access is granted by the payment confirmation, not by this page."
              : "已收到付款。如果課題未出現，請等一陣再重新整理：開通由付款確認處理，唔係由呢頁開通。"}
          </p>
        ) : null}

        {state.kind === "loading" ? (
          <div aria-busy="true" className="mt-6">
            <p role="status" className="sr-only">
              {en ? "Loading your notes…" : "正在載入你嘅筆記…"}
            </p>
            <CardGridSkeleton />
          </div>
        ) : state.kind === "login" ? (
          <div className="mt-6">
            <p className="mb-3 text-sm text-ink-muted">
              {en
                ? "Log in with the account you bought with to see and download your notes."
                : "用購買時嘅帳戶登入，先睇到同下載到你嘅筆記。"}
            </p>
            <GoogleSignInButton next="/notes-pack/my" />
          </div>
        ) : state.kind === "error" ? (
          <div className="mt-6">
            <p role="alert" className="text-sm text-ink">
              {en
                ? "We could not load your notes right now."
                : "暫時載入唔到你嘅筆記。"}
            </p>
            <button type="button" onClick={() => void load()} className="btn-secondary mt-3 min-h-11 text-sm">
              {en ? "Try again" : "再試一次"}
            </button>
          </div>
        ) : state.entitlements.length === 0 ? (
          <div className="mt-6">
            <p className="text-sm text-ink-muted">
              {en
                ? "No paid notes on this account yet. Online notes stay free either way."
                : "呢個帳戶暫時未有付費筆記。線上筆記照舊免費。"}
            </p>
            <p className="mt-3 text-sm">
              <Link href="/notes#paid-notes" className="underline">
                {en ? "See the notes print pack" : "睇筆記整理列印包"}
              </Link>
              {" · "}
              <Link href="/notes" className="underline">
                {en ? "Free notes" : "免費筆記"}
              </Link>
            </p>
          </div>
        ) : (
          <>
            {downloadError ? (
              <p role="alert" className="mt-4 rounded-lg border border-rose/25 bg-surface-raised px-3 py-2 text-sm text-ink">
                {downloadError}
              </p>
            ) : null}
            {state.entitlements.map((entitlement) => {
              const files = state.files.filter(
                (f) =>
                  f.subject === entitlement.subject &&
                  (entitlement.topic === null ||
                    f.topic === entitlement.topic) &&
                  entitlement.languages.includes(f.language) &&
                  f.version === entitlement.version,
              );
              const heading =
                entitlement.topic === null
                  ? notesSubjectName(entitlement.subject, en ? "en" : "zh")
                  : `${notesSubjectName(entitlement.subject, en ? "en" : "zh")} · ${notesTopicName(entitlement.subject, entitlement.topic, en)}`;
              const expiry = new Date(entitlement.expires_at).toLocaleDateString(
                en ? "en-HK" : "zh-HK",
                { year: "numeric", month: "long", day: "numeric" },
              );
              return (
                <section
                  key={`${entitlement.subject}-${entitlement.topic ?? "all"}-${entitlement.version}`}
                  aria-label={heading}
                  className="mt-8"
                >
                  <h2 className="text-base font-bold text-ink">
                    {heading}
                    <span className="ml-2 text-sm font-normal text-ink-muted">
                      {entitlement.languages.length > 1
                        ? en
                          ? "Chinese and English editions"
                          : "中英兩版"
                        : entitlement.languages[0] === "en"
                          ? en
                            ? "English edition"
                            : "英文版"
                          : en
                            ? "Chinese edition"
                            : "中文版"}
                    </span>
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {en
                      ? `Re-download until ${expiry}. Downloads are watermarked for your account.`
                      : `可重複下載至 ${expiry}。下載檔案會加上你帳戶嘅水印。`}
                  </p>
                  {files.length === 0 ? (
                    <p className="mt-3 text-sm text-ink-muted">
                      {en
                        ? "Files for this topic are being prepared. They will appear here."
                        : "呢個課題檔案準備中，齊咗會出現喺呢度。"}
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {files.map((file) => (
                        <li
                          key={file.note_id}
                          className="flex min-h-11 flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2"
                        >
                          <span className="text-sm text-ink">
                            {notesTopicName(file.subject, file.topic, en)}
                            <span className="ml-2 text-[11px] text-ink-muted">
                              {file.language === "en"
                                ? en
                                  ? "English"
                                  : "英文版"
                                : en
                                  ? "Chinese"
                                  : "中文版"}
                            </span>
                          </span>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            aria-busy={downloading === file.note_id}
                            onClick={() => void download(file.note_id)}
                            className="btn-secondary min-h-11 text-sm"
                          >
                            {downloading === file.note_id
                              ? en
                                ? "Preparing…"
                                : "準備中…"
                              : en
                                ? "Download PDF"
                                : "下載 PDF"}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </>
        )}
      </div>
    </main>
  );
}
