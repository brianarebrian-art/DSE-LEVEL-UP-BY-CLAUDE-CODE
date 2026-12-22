# DSE Level Up

Topic-by-topic Hong Kong DSE exam practice across 25 subjects.
Master the logic, not memorised answers.

Live product: https://www.dselevelup.com

## The problem

Hong Kong DSE candidates revise across many subjects and topics.
Past-paper drilling alone often teaches memorised answers, not transferable logic.
Quality topic-level practice is fragmented, and much of it sits behind paywalls or advertising.

## The product

DSE Level Up is a live bilingual (Chinese / English interface) practice platform:

- Topic-by-topic practice across 25 DSE subjects, with explanations that break down question logic.
- Basic functions free, with no advertising. Logged-in students can practise without a daily cap.
- Printable mock practice papers, generated per subject and topic, clearly labelled as original DSE Level Up material, not HKEAA papers.
- Study notes, exam-day planning tools, and a calm support space for candidates.
- Original questions only. No copied past papers. No grade guarantees or grade prediction.

## Business model

- Free core practice builds trust and repeat use. No advertising.
- Printable practice papers: first paper free to try, then HK$12 per paper or HK$79 for ten. Referral gives both students five papers.
- Paid topic notes are in tester-only validation at planned prices of HK$39 per topic and HK$99 for three topics. They are not yet on public sale, and no public launch date has been announced.

## Current stage

- Product is live in production, with payments, refunds and entitlement revocation tested end to end on the founder's own account.
- The current focus is proving retained paid conversion for printable papers with real students, building on a solid foundation before expanding.
- Measurement is aggregate and privacy-preserving. It records categories such as subject, format and login state, not personal data, answers, email or payment details.
- Known gaps are stated openly on the site, including subjects and skills not yet fully covered and teacher per-question review not yet completed.

## Why this can work

- Trust first: free basic functions, no ads, no fake testimonials, no ranking or band labels.
- Breadth: one account covers 25 subjects instead of a single-subject tool.
- Print bridge: paper practice matches how many candidates still revise, and gives a clear paid step after a free trial.
- Low fixed-cost structure: a small founding team, cloud infrastructure, and automated content pipelines with human-set quality gates.

## Team

- Brian Ho, co-founder, CEO and CTO. Question bank, technology and product direction.
- Yuna Wong, co-founder and COO. Content, visual design and community.

## Roadmap

1. Prove retained paid conversion for printable papers with real students.
2. Open paid notes in phases only for subjects that pass quality gates.
3. Deepen subject demonstrations and official-information content for discovery.

## Contact

Website: https://www.dselevelup.com

---

## 中文摘要

DSE Level Up 係已上線嘅香港 DSE 課題練習平台，涵蓋 25 科，中英介面。
基本功能免費，冇廣告。列印練習卷免費試 1 份，其後 HK$12 一份、HK$79 十份。
付費筆記仍係測試員驗證階段，未公開開賣。
團隊現正驗證真學生付費轉換，先打好基礎，唔喺基礎不足下擴張。
掌握邏輯，唔係背答案。

## Technical appendix

Built with Next.js 16 (see `package.json` for the current version), Node.js 26.x (see `.nvmrc`), Supabase and Vercel.

Local development:

```bash
npm ci
npm run dev
```

Checks:

```bash
npm run test:ci
npm run typecheck
npm run lint
npm run qa
npm run secret:scan
npm run build
```

This is not an official HKEAA website. Practice material is original DSE Level Up material, not HKEAA papers, and no examination result is guaranteed.
