import type { Question, ContentManifest, FieldId } from '@/types'
import questionData from './questions/questions.json'

/* 分野日本語名（SPEC §シラバス10分野・FieldBadge と一致） */
const FIELD_NAMES: Record<FieldId, string> = {
  'ai-overview':    '①人工知能とは',
  'ai-trends':      '②人工知能をめぐる動向',
  'ml-overview':    '③機械学習の概要',
  'dl-overview':    '④ディープラーニングの概要',
  'dl-techniques':  '⑤ディープラーニングの要素技術',
  'dl-applications':'⑥ディープラーニングの応用例',
  'ai-society':     '⑦AIの社会実装に向けて',
  'math-stats':     '⑧数理・統計知識',
  'ai-law':         '⑨法律と契約',
  'ai-ethics':      '⑩AI倫理・AIガバナンス',
}

/* フィールドIDごとに manifest で表示する日本語ラベル（SPEC §分野別配分） */
const FIELD_TARGET_COUNTS: Record<FieldId, number> = {
  'ai-overview':    8,
  'ai-trends':      12,
  'ml-overview':    18,
  'dl-overview':    18,
  'dl-techniques':  22,
  'dl-applications':20,
  'ai-society':     16,
  'math-stats':     12,
  'ai-law':         12,
  'ai-ethics':      12,
}

const rawQuestions = questionData as Question[]

function buildManifest(questions: Question[]): ContentManifest {
  const countByField: Partial<Record<FieldId, number>> = {}
  for (const q of questions) {
    countByField[q.fieldId] = (countByField[q.fieldId] ?? 0) + 1
  }

  const fields = (Object.keys(FIELD_TARGET_COUNTS) as FieldId[])
    .filter((id) => (countByField[id] ?? 0) > 0)
    .map((id) => ({
      id,
      name: FIELD_NAMES[id],
      questionCount: countByField[id] ?? 0,
    }))

  return {
    version: '1.0.0',
    knowledgeBaseDate: '2024年改訂シラバス準拠（知識基準日: 2024年11月以降）',
    fields,
    totalQuestions: questions.length,
  }
}

export const ALL_QUESTIONS: Question[] = rawQuestions
export const MANIFEST: ContentManifest = buildManifest(rawQuestions)
