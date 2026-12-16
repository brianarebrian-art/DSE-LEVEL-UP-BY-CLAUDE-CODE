// Paid notes subject catalogue: pure data, safe on server and client.
// IDs and names mirror data/subjects.ts in the site repo (25 subjects).
// Language rule (HKEAA): Chinese Language, English Language, Chinese
// Literature, Literature in English and Chinese History are single-language
// subjects; every other Category A subject has Chinese and English papers,
// so its notes pack includes both editions at no extra charge.

import type { NotesLanguage } from "./catalog";

export interface NotesSubject {
  id: string;
  nameZh: string;
  nameEn: string;
  /** Editions included in the pack. Length 1 = single-language subject. */
  languages: readonly NotesLanguage[];
}

const BOTH: readonly NotesLanguage[] = ["zh", "en"];
const ZH_ONLY: readonly NotesLanguage[] = ["zh"];
const EN_ONLY: readonly NotesLanguage[] = ["en"];

export const NOTES_SUBJECTS: readonly NotesSubject[] = [
  { id: "math", nameZh: "數學（必修部分）", nameEn: "Mathematics (Compulsory)", languages: BOTH },
  { id: "m1", nameZh: "數學 M1（微積分與統計）", nameEn: "Mathematics Extended M1", languages: BOTH },
  { id: "m2", nameZh: "數學 M2（代數與微積分）", nameEn: "Mathematics Extended M2", languages: BOTH },
  { id: "chinese", nameZh: "中國語文", nameEn: "Chinese Language", languages: ZH_ONLY },
  { id: "english", nameZh: "英國語文", nameEn: "English Language", languages: EN_ONLY },
  { id: "csd", nameZh: "公民與社會發展", nameEn: "Citizenship & Social Development", languages: BOTH },
  { id: "physics", nameZh: "物理", nameEn: "Physics", languages: BOTH },
  { id: "chemistry", nameZh: "化學", nameEn: "Chemistry", languages: BOTH },
  { id: "biology", nameZh: "生物", nameEn: "Biology", languages: BOTH },
  { id: "economics", nameZh: "經濟", nameEn: "Economics", languages: BOTH },
  { id: "bafs", nameZh: "企業、會計與財務概論", nameEn: "BAFS", languages: BOTH },
  { id: "ict", nameZh: "資訊及通訊科技", nameEn: "ICT", languages: BOTH },
  { id: "geography", nameZh: "地理", nameEn: "Geography", languages: BOTH },
  { id: "history", nameZh: "歷史", nameEn: "History", languages: BOTH },
  { id: "chinese-history", nameZh: "中國歷史", nameEn: "Chinese History", languages: ZH_ONLY },
  { id: "chinese-literature", nameZh: "中國文學", nameEn: "Chinese Literature", languages: ZH_ONLY },
  { id: "english-literature", nameZh: "英語文學", nameEn: "Literature in English", languages: EN_ONLY },
  { id: "ethics-religious", nameZh: "倫理與宗教", nameEn: "Ethics & Religious Studies", languages: BOTH },
  { id: "ths", nameZh: "旅遊與款待", nameEn: "Tourism & Hospitality", languages: BOTH },
  { id: "health-management", nameZh: "健康管理與社會關懷", nameEn: "Health Management & Social Care", languages: BOTH },
  { id: "design-tech", nameZh: "設計與應用科技", nameEn: "Design & Applied Technology", languages: BOTH },
  { id: "technology-living", nameZh: "科技與生活", nameEn: "Technology and Living", languages: BOTH },
  { id: "visual-arts", nameZh: "視覺藝術", nameEn: "Visual Arts", languages: BOTH },
  { id: "music", nameZh: "音樂", nameEn: "Music", languages: BOTH },
  { id: "pe", nameZh: "體育", nameEn: "Physical Education", languages: BOTH },
];

const BY_ID = new Map(NOTES_SUBJECTS.map((s) => [s.id, s]));

export function notesSubject(id: string): NotesSubject | null {
  return BY_ID.get(id) ?? null;
}

/** Display name in the interface language; falls back to the raw slug. */
export function notesSubjectName(id: string, locale: "zh" | "en"): string {
  const subject = BY_ID.get(id);
  if (!subject) return id;
  return locale === "en" ? subject.nameEn : subject.nameZh;
}
