import type { Question, QuestionId, FieldId } from '@/types'

/**
 * 誤答が古い順に復習対象を返す（DESIGN_UI §4.7.4・R-007）
 * wrongIds は progressStore に登録された時系列順（古い→新しい）
 */
export function pickWrongQuestions(
  pool: Question[],
  wrongIds: QuestionId[]
): Question[] {
  const poolMap = new Map(pool.map((q) => [q.id, q]))
  return wrongIds
    .map((id) => poolMap.get(id))
    .filter((q): q is Question => q !== undefined)
}

/** 苦手分野の弱点プールを返す */
export function pickWeakFieldQuestions(
  pool: Question[],
  weakFields: FieldId[]
): Question[] {
  const fieldSet = new Set(weakFields)
  return pool.filter((q) => fieldSet.has(q.fieldId))
}
