import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { getActiveSubjects } from '@/data/subjects'
import { mathQuestions } from '@/data/questions/math'
import type { MCQuestion } from '@/data/questions/types'
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import PrototypeClient from './PrototypeClient'
import './prototype.css'

export const metadata: Metadata = {
  title: 'DSE LEVEL UP — UI subtraction proposal',
  description: 'A review-only, mobile-first prototype and evidence-based UI audit for DSE LEVEL UP.',
  robots: { index: false, follow: false },
}

function parseMarkdownTable(section: string, marker: string): { headers: string[]; rows: string[][] } {
  const lines = section.split('\n')
  const start = lines.findIndex((line) => line.startsWith(marker))
  if (start < 0) return { headers: [], rows: [] }
  const tableStart = lines[start]?.trim().startsWith('|')
    ? start
    : lines.findIndex((line, index) => index > start && line.trim().startsWith('|'))
  if (tableStart < 0) return { headers: [], rows: [] }
  const tableLines: string[] = []
  for (const line of lines.slice(tableStart)) {
    if (!line.trim().startsWith('|')) break
    tableLines.push(line)
  }
  const parse = (line: string) => line.split('|').slice(1, -1).map((cell) => cell.trim().replaceAll('`', ''))
  const headers = parse(tableLines[0] ?? '')
  return { headers, rows: tableLines.slice(2).map(parse) }
}

export default async function UiSubtractionPage() {
  const audit = await readFile(join(process.cwd(), 'UI_SUBTRACTION_AUDIT.md'), 'utf8')
  const auditTable = parseMarkdownTable(audit, '| Page | Element |')
  const mapTable = parseMarkdownTable(audit, '| Page | Before (visible control/content families) |')
  const subjects = getActiveSubjects().map((subject) => ({
    id: subject.id,
    name: subject.name,
    nameEn: subject.nameEn,
  }))
  const topicsBySubject = Object.fromEntries(
    Object.entries(TOPIC_LABELS).map(([subjectId, labels]) => [
      subjectId,
      labels.map((topic) => ({ id: topic.id, zh: topic.zh, en: topic.en ?? topic.zh })),
    ]),
  )
  const multipleChoiceQuestions = mathQuestions.filter(
    (question): question is MCQuestion => question.type === 'mc',
  )
  const mathTopics = Array.from(
    multipleChoiceQuestions.reduce((topics, question) => {
      const current = topics.get(question.topic) ?? {
        id: question.topic,
        zh: question.topicZh,
        en: question.topicEn ?? question.topicZh,
        questions: [] as MCQuestion[],
      }
      current.questions.push(question)
      topics.set(question.topic, current)
      return topics
    }, new Map<string, { id: string; zh: string; en: string; questions: MCQuestion[] }>()).values(),
  ).filter((topic) => topic.questions.length >= 10)
    .map(({ id, zh, en, questions }) => ({ id, zh, en, questions: questions.slice(0, 10) }))

  return (
    <PrototypeClient
      auditRows={auditTable.rows}
      auditHeaders={auditTable.headers}
      mapRows={mapTable.rows}
      mapHeaders={mapTable.headers}
      subjects={subjects}
      topicsBySubject={topicsBySubject}
      mathTopics={mathTopics}
    />
  )
}
