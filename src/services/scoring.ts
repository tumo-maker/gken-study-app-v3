import type { Question, ScoreResult, FieldId } from '@/types'

export const PASS_MARK = 0.7
export const PASS_MARK_LABEL = '目安70%（公式非公開・本アプリ基準）'

/**
 * 採点（DESIGN.md §5 / R-006）
 * shuffledOrders: 模試開始時に固定したシャッフル順。displayIndex を元choicesに変換するために使う。
 */
export function scoreExam(
  questions: Question[],
  answers: (number | null)[],
  shuffledOrders: number[][]
): ScoreResult {
  const byField: Partial<Record<FieldId, { correct: number; total: number }>> = {}

  let totalCorrect = 0

  questions.forEach((q, i) => {
    const fieldId = q.fieldId
    const entry = byField[fieldId] ?? { correct: 0, total: 0 }
    byField[fieldId] = entry
    entry.total++

    const displayIdx = answers[i]
    if (displayIdx === null) return

    const order = shuffledOrders[i]
    const originalIdx = order[displayIdx]
    const isCorrect = q.choices[originalIdx]?.isCorrect === true

    if (isCorrect) {
      totalCorrect++
      entry.correct++
    }
  })

  return {
    total: questions.length,
    correct: totalCorrect,
    rate: questions.length > 0 ? totalCorrect / questions.length : 0,
    byField,
  }
}
