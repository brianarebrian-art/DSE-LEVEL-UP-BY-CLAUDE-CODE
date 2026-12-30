"use client";

// Sales + purchase UI for the paid notes print pack.
// Prices shown here are display only: the server re-derives the amount
// from lib/notesPack/catalog.ts and ignores anything the client sends.
// Pricing: HK$39 for 1 topic, HK$99 for 3 topics, which may mix
// subjects. Paid notes are tester-only and not on public sale yet. Selection survives the login round-trip via sessionStorage
// plus the ?pack=&topics= query on the sign-in return path.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import { ButtonSkeleton } from "../../components/Skeleton";
import GuardianConsent from "../../components/GuardianConsent";
import { useAuthSession } from "../../lib/auth/session";
import { useLocale } from "../../lib/i18n";
import { topicKey, type NotesPackCode } from "../../lib/notesPack/catalog";
import { notesSubject, notesSubjectName } from "../../lib/notesPack/subjects";
import { TOPIC_LABELS } from "../subjects/topicCatalog";

const STORAGE_KEY = "notes-pack-selection-v2";

export interface SellableTopicOption {
  subject: string;
  topic: string;
  languages: string[];
  pageCount: number | null;
}

/** Topic display name; falls back to a readable slug when unlabelled. */
export function notesTopicName(
  subject: string,
  topic: string,
  en: boolean,
): string {
  const label = (TOPIC_LABELS[subject] ?? []).find((t) => t.id === topic);
  const name = en ? label?.en : label?.zh;
  return name || topic.replace(/_/g, " ");
}

const LIMITS = {
  zh: [
    "線上筆記繼續免費，唔買都睇得晒。收費買嘅係按課題整理好嘅可列印檔案，唔係獨家內容。",
    "筆記未經教師逐頁審定，唔會保證成績，亦唔係考評局教材。",
    "每個課題 HK$39；三課題 HK$99，可跨科揀。付費筆記測試員限定，未公開開賣。雙語科目課題中英兩版都包，唔另收費。單一語言科目只包作答語言版，揀課題時會標明。",
    "購買後 12 個月內可重複下載已買課題同一版本；修訂版推出時，購買期內免費更新。",
    "下載檔案會即時加上買家水印，請勿轉發。退款按課題取消下載權：退邊個課題就封邊個，其他已買課題不受影響。已下載檔案按條款處理。",
    "需要登入帳戶先可以購買同下載，授權綁定購買帳戶，唔可以轉讓。",
  ],
  en: [
    "Online notes stay free for everyone. The paid pack is the same material organised into printable files by topic, not exclusive content.",
    "Notes are not reviewed page by page by a teacher, do not guarantee grades, and are not HKEAA material.",
    "HK$39 per topic, or HK$99 for 3 topics, which may mix subjects. Paid notes are tester-only and not on public sale yet. Topics in bilingual subjects include both Chinese and English editions at no extra charge. Single-language subjects include only the answering-language edition, labelled when you choose.",
    "Re-download the topics you bought, same version, for 12 months after purchase; revisions are free within that period.",
    "Downloads are watermarked for the buyer at download time. Do not share them. Refunds cancel download access per topic: only the refunded topic is blocked, other topics you own are unaffected. Files already downloaded are covered by the terms.",
    "You must be logged in to buy and download. Access is tied to the purchasing account and is not transferable.",
  ],
} as const;

const ERROR_TEXT: Record<string, { zh: string; en: string }> = {
    login_required: {
    zh: "請先登入，再完成購買。已揀課題會保留。",
    en: "Please log in first. Your selection is kept.",
  },
  already_owned: {
    zh: "你已經買咗其中一個課題，唔會重複收費。去「我嘅筆記」下載，或者改揀其他課題。",
    en: "You already own one of these topics, so we will not charge you again. Download it from My notes, or choose different topics.",
  },
  subject_not_on_sale: {
    zh: "其中一科暫未上架，請改揀其他課題。",
    en: "One subject is not on sale yet. Please choose another topic.",
  },
  topic_unavailable: {
    zh: "其中一個課題檔案暫未齊，暫時買唔到，唔會收費。",
    en: "Files for one topic are not ready yet, so it cannot be bought right now. You have not been charged.",
  },
  subject_unavailable: {
    zh: "其中一個課題檔案暫未齊，暫時買唔到，唔會收費。",
    en: "Files for one topic are not ready yet, so it cannot be bought right now. You have not been charged.",
  },
  duplicate_topic: {
    zh: "同一個課題揀咗兩次，請檢查再試。",
    en: "The same topic was chosen twice. Please check and try again.",
  },
  invalid_topic: {
    zh: "其中一個課題唔正確，請重新揀課題。",
    en: "One topic is not valid. Please choose again.",
  },
  language_not_available: {
    zh: "呢科只有作答語言版，請重新揀課題。",
    en: "This subject only has its answering-language edition. Please choose again.",
  },
  invalid_selection_count: {
    zh: "揀課題數量唔啱，請檢查再試。",
    en: "The number of topics does not match the pack. Please check and try again.",
  },
  guardian_consent_required: {
    zh: "付款前請先勾選年齡／監護人同意聲明。",
    en: "Please tick the age / guardian-consent statement before paying.",
  },
  checkout_not_live: {
    zh: "收費暫未開放，唔會收費。",
    en: "Paid checkout is not open yet. You have not been charged.",
  },
};

function errorText(code: string, en: boolean): string {
  const known = ERROR_TEXT[code];
  if (known) return en ? known.en : known.zh;
  return en
    ? "Checkout is unavailable right now. You have not been charged. Please try again later."
    : "暫時未能結帳，唔會收費，請稍後再試。";
}

export default function NotesPackClient({
  launchedSubjects,
  topics,
  ownedTopics,
  checkoutStatus,
  embedded = false,
}: {
  launchedSubjects: string[];
  topics: SellableTopicOption[];
  ownedTopics: string[];
  checkoutStatus: string | null;
  embedded?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const { status } = useAuthSession();

  const [pack, setPack] = useState<NotesPackCode>("single");
  // Chosen topics as "subject/topic" keys; may mix subjects.
  const [chosen, setChosen] = useState<string[]>([]);
  const [activeSubject, setActiveSubject] = useState<string>(
    launchedSubjects[0] ?? "",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardianConsent, setGuardianConsent] = useState(false);

  const needed = pack === "single" ? 1 : 3;
  const price = pack === "single" ? 39 : 99;
  const sellableKeys = useMemo(
    () =>
      new Set(
        topics
          .map((t) => topicKey(t.subject, t.topic))
          .filter((key) => !ownedTopics.includes(key)),
      ),
    [topics, ownedTopics],
  );
  const activeTopics = topics.filter((t) => t.subject === activeSubject);

  // Restore a selection kept across the login round-trip (query wins,
  // then sessionStorage). Only launched subjects are restored.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawPack = params.get("pack");
    const rawTopics = params.get("topics");
    let restoredPack: NotesPackCode | null =
      rawPack === "three" || rawPack === "single" ? rawPack : null;
    let restoredTopics: string[] = rawTopics
      ? rawTopics.split(",").filter((key) => sellableKeys.has(key))
      : [];
    if (!rawTopics) {
      try {
        const saved = JSON.parse(
          window.sessionStorage.getItem(STORAGE_KEY) ?? "null",
        ) as { pack?: unknown; topics?: unknown } | null;
        if (saved) {
          if (saved.pack === "three" || saved.pack === "single") {
            restoredPack = saved.pack;
          }
          if (Array.isArray(saved.topics)) {
            restoredTopics = saved.topics.filter(
              (key): key is string =>
                typeof key === "string" && sellableKeys.has(key),
            );
          }
        }
      } catch {
        // Corrupt saved state: start fresh, never block the page.
      }
    }
    if (restoredPack) setPack(restoredPack);
    if (restoredTopics.length > 0) {
      const limit = restoredPack === "three" ? 3 : 1;
      setChosen([...new Set(restoredTopics)].slice(0, limit));
    }
    // Run once on mount; launchedSubjects is server-fixed for this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ pack, topics: chosen }),
      );
    } catch {
      // Private mode: the query-string return path still keeps selection.
    }
  }, [pack, chosen]);

  const returnPath = useMemo(() => {
    const chosenTopics = chosen.join(",");
    return `/notes?pack=${pack}${chosenTopics ? `&topics=${chosenTopics}` : ""}#paid-notes`;
  }, [pack, chosen]);

  function toggleTopic(id: string) {
    setError(null);
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= needed) {
        return needed === 1 ? [id] : prev;
      }
      return [...prev, id];
    });
  }

  function changePack(next: NotesPackCode) {
    setError(null);
    setPack(next);
    setChosen((prev) => prev.slice(0, next === "single" ? 1 : 3));
  }

  async function buy() {
    if (busy || chosen.length !== needed) return;
    if (!guardianConsent) {
      setError(errorText("guardian_consent_required", en));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/notes/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          guardianConsent: true,
          pack,
          locale: en ? "en" : "zh",
          selections: chosen.map((key) => {
            const [subject, topic] = key.split("/");
            return {
            subject,
            topic,
            // Preferred edition; bilingual packs grant both editions,
            // single-language subjects grant their own edition.
            language:
              notesSubject(subject)?.languages.length === 1
                ? notesSubject(subject)!.languages[0]
                : en
                  ? "en"
                  : "zh",
            };
          }),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        url?: unknown;
        error?: unknown;
      } | null;
      if (response.ok && typeof data?.url === "string") {
        window.location.assign(data.url);
        return;
      }
      setError(errorText(typeof data?.error === "string" ? data.error : "", en));
    } catch {
      setError(errorText("", en));
    }
    setBusy(false);
  }

  const Wrapper = embedded ? "section" : "main";
  const Heading = embedded ? "h2" : "h1";
  return (
    <Wrapper id={embedded ? "paid-notes" : undefined} className={embedded ? "no-print scroll-mt-24 border-y border-line bg-surface-raised px-4 py-10" : "min-h-screen px-4 py-10"}>
      <div className="mx-auto max-w-3xl">
        <Heading className="text-2xl font-medium text-ink">
          {en ? "Paid topic notes" : "付費課題筆記"}
        </Heading>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {en
            ? "Online notes stay free. This pack organises the notes into one printable PDF per topic, with zero-base preview, scoring points, common mistakes and a QR code to the matching online practice."
            : "線上筆記繼續免費。呢個列印包將筆記按課題整理成逐課 PDF，有零基礎預習、得分點、常見錯誤，同一課線上練習 QR，方便列印同離線溫習。"}
        </p>

        {checkoutStatus === "cancelled" ? (
          <p role="status" className="mt-4 rounded-lg border border-gold bg-surface-sunken px-3 py-2 text-sm text-ink">
            {en
              ? "Checkout was cancelled. You have not been charged, and your selection is kept below."
              : "已取消結帳，唔會收費。已揀課題保留喺下面。"}
          </p>
        ) : null}

        <section aria-label={en ? "Choose a pack" : "揀套裝"} className="mt-6">
          <h2 className="text-base font-bold text-ink">
            {en ? "Choose a pack" : "揀套裝"}
          </h2>
          {/* B 檔案夾式（預覽）：課題檔案夾標籤加檔案身，逐課整理，唔扮老師審定。 */}
          <div className="mt-3">
            <div aria-hidden className="ml-2 inline-block rounded-t-xl bg-accent-strong px-4 py-1.5 text-sm font-bold text-on-accent">
              {en ? "Topic file" : "課題檔案"}
            </div>
            <div className="rounded-2xl rounded-tl-none border border-line bg-surface p-4">
              <p className="text-base font-bold text-ink">
                {en ? "One PDF per topic, read topic by topic." : "一課題一份 PDF，逐課慢慢睇。"}
              </p>
              <p className="mt-2 inline-block rounded-full bg-surface-sunken px-3 py-1 text-xs font-semibold text-ink">
                {en ? "Not on public sale yet — tester stage" : "未公開開賣，tester 階段"}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { code: "single" as const, zh: "HK$39／課題", en: "HK$39 / topic", noteZh: "任選 1 個課題，中英版按科目提供", noteEn: "Any 1 topic; editions by subject" },
                    { code: "three" as const, zh: "HK$99／三課題", en: "HK$99 / 3 topics", noteZh: "可跨科揀，平均 HK$33／課題", noteEn: "May mix subjects, HK$33 each on average" },
                  ]
                ).map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    aria-pressed={pack === option.code}
                    onClick={() => changePack(option.code)}
                    className={`min-h-11 rounded-2xl border-2 p-4 text-left ${
                      pack === option.code
                        ? "border-accent bg-surface-raised"
                        : "border-line bg-surface-raised"
                    }`}
                  >
                    <span className="block text-xl font-bold text-ink">
                      {en ? option.en : option.zh}
                    </span>
                    <span className="mt-1 block text-sm text-ink-muted">
                      {en ? option.noteEn : option.noteZh}
                    </span>
                    {pack === option.code ? (
                      <span className="mt-2 block text-xs font-semibold text-accent">
                        {en ? "Selected" : "已揀"}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            {en
              ? "One-off payment, not a subscription. Re-download for 12 months."
              : "一次性收費，唔係訂閱。購買後 12 個月內可重複下載。"}
          </p>
        </section>

        <section aria-label={en ? "Choose topics" : "揀課題"} className="mt-8">
          <h2 className="text-base font-bold text-ink">
            {en
              ? `Choose ${needed} topic${needed === 1 ? "" : "s"} (${chosen.length}/${needed})`
              : `揀 ${needed} 個課題（已揀 ${chosen.length}/${needed}）`}
          </h2>
          {topics.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              {en ? "Not on sale yet. " : "暫未上架。"}
              <Link href="/notes" className="underline">
                {en ? "Read the free notes" : "先睇免費筆記"}
              </Link>
            </p>
          ) : (
            <>
              <div
                role="group"
                aria-label={en ? "Subject" : "科目"}
                className="mt-3 flex flex-wrap gap-2"
              >
                {launchedSubjects.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeSubject === id}
                    onClick={() => setActiveSubject(id)}
                    className={`min-h-11 rounded-full border px-3 py-2 text-sm ${
                      activeSubject === id
                        ? "border-accent bg-surface-raised font-bold text-ink"
                        : "border-line bg-surface-raised text-ink-muted"
                    }`}
                  >
                    {notesSubjectName(id, en ? "en" : "zh")}
                  </button>
                ))}
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {activeTopics.map((option) => {
                  const key = topicKey(option.subject, option.topic);
                  const meta = notesSubject(option.subject);
                  const singleLanguage =
                    meta !== null && meta.languages.length === 1;
                  const checked = chosen.includes(key);
                  const owned = ownedTopics.includes(key);
                  return (
                    <li key={key}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={owned}
                          onChange={() => toggleTopic(key)}
                          className="h-5 w-5 shrink-0"
                        />
                        <span className="text-sm text-ink">
                          {notesTopicName(option.subject, option.topic, en)}
                          <span className="block text-xs text-ink-muted">
                            {notesSubjectName(
                              option.subject,
                              en ? "en" : "zh",
                            )}
                            {option.pageCount
                              ? en
                                ? ` · ${option.pageCount} pages`
                                : ` · ${option.pageCount} 頁`
                              : ""}
                            {" · "}
                            {owned
                              ? en
                                ? "Already owned - download it from My notes"
                                : "已購買，去「我嘅筆記」下載"
                              : singleLanguage
                                ? meta.languages[0] === "zh"
                                  ? en
                                    ? "Chinese edition only (answering language)"
                                    : "只有中文版（作答語言）"
                                  : en
                                    ? "English edition only (answering language)"
                                    : "只有英文版（作答語言）"
                                : en
                                  ? "Chinese and English editions included"
                                  : "中英兩版都包"}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              {chosen.length > 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  {en ? "Chosen: " : "已揀："}
                  {chosen
                    .map((key) => {
                      const [subject, topic] = key.split("/");
                      return `${notesSubjectName(subject, en ? "en" : "zh")} · ${notesTopicName(subject, topic, en)}`;
                    })
                    .join(en ? "; " : "；")}
                </p>
              ) : null}
            </>
          )}
        </section>

        {error ? (
          <p role="alert" className="mt-4 rounded-lg border border-rose/25 bg-surface-raised px-3 py-2 text-sm text-ink">
            {error}
          </p>
        ) : null}

        <GuardianConsent en={en} checked={guardianConsent} onChange={setGuardianConsent} id="notes-guardian-consent" />

        <div className="mt-6">
          {status === "authenticated" ? (
            <button
              type="button"
              disabled={busy || !guardianConsent || chosen.length !== needed || topics.length === 0}
              aria-busy={busy}
              onClick={() => void buy()}
              className="btn-primary min-h-11 w-full"
            >
              {busy
                ? en
                  ? "Opening secure checkout…"
                  : "正在開啟安全結帳…"
                : en
                  ? `Buy for HK$${price}`
                  : `以 HK$${price} 購買`}
            </button>
          ) : status === "loading" ? (
            <div aria-busy="true">
              <p role="status" className="sr-only">
                {en ? "Checking your login…" : "正在確認登入狀態…"}
              </p>
              <ButtonSkeleton />
            </div>
          ) : (
            <>
              <p className="mb-3 text-sm text-ink-muted">
                {en
                  ? "Log in to buy. Your selection is kept and you will come back to this page."
                  : "登入後購買。已揀課題會保留，登入後返嚟呢頁。"}
              </p>
              <GoogleSignInButton next={returnPath} />
            </>
          )}
          <p className="mt-3 text-sm text-ink-muted">
            <Link href="/notes-pack/my" className="underline">
              {en ? "My notes" : "我嘅筆記"}
            </Link>
            {" · "}
            <Link href="/terms" className="underline">
              {en ? "Terms" : "條款"}
            </Link>
          </p>
        </div>

        <section aria-label={en ? "Before you buy" : "購買前請留意"} className="mt-10">
          <h2 className="text-base font-bold text-ink">
            {en ? "Before you buy" : "購買前請留意"}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            {(en ? LIMITS.en : LIMITS.zh).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      </div>
    </Wrapper>
  );
}
